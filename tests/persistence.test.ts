/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */

import { themeChanged } from "../src/features/preferences/preferencesSlice";
import { hydrateStore, resetCorruptState } from "../src/persistence/hydration";
import {
  CORRUPT_BACKUP_KEY,
  STORAGE_KEY,
  type StorageAdapter,
} from "../src/persistence/storage";
import { createAppStore } from "../src/store/store";

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function createFakeAdapter(initial?: string, writeDelayMs = 0) {
  const data = new Map<string, string>();
  const control = { failWrites: false };
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  const adapter: StorageAdapter = {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      await new Promise((resolve) => setTimeout(resolve, writeDelayMs));
      if (control.failWrites) throw new Error("disk full");
      data.set(key, value);
    },
    removeItem: async (key) => {
      data.delete(key);
    },
  };
  return { adapter, data, control };
}

async function bootStore(adapter: StorageAdapter) {
  const app = createAppStore(adapter);
  await hydrateStore(app.store.dispatch, adapter);
  return app;
}

async function settle(app: Awaited<ReturnType<typeof bootStore>>) {
  await tick();
  await app.persistence.flush();
}

const storedTheme = (data: Map<string, string>) =>
  JSON.parse(data.get(STORAGE_KEY) as string).data.preferences.themeId;

describe("persistence", () => {
  it("starts from defaults when storage is empty", async () => {
    const { adapter } = createFakeAdapter();
    const { store } = await bootStore(adapter);
    const state = store.getState();
    expect(state.app.hydration.status).toBe("ready");
    expect(state.categories.ids).toHaveLength(11);
    expect(state.preferences.themeId).toBe("sunshine");
  });

  it("saves changes and restores them in a new store", async () => {
    const { adapter, data } = createFakeAdapter();
    const first = await bootStore(adapter);
    first.store.dispatch(themeChanged("night"));
    await settle(first);

    const second = await bootStore(adapter);
    expect(storedTheme(data)).toBe("night");
    expect(second.store.getState().preferences.themeId).toBe("night");
  });

  it("coalesces delayed writes so the newest state wins", async () => {
    const { adapter, data } = createFakeAdapter(undefined, 20);
    const app = await bootStore(adapter);
    app.store.dispatch(themeChanged("fresh"));
    app.store.dispatch(themeChanged("night"));
    app.store.dispatch(themeChanged("blueberry"));
    await settle(app);
    expect(storedTheme(data)).toBe("blueberry");
  });

  it("does not overwrite corrupt data and offers recovery", async () => {
    const { adapter, data } = createFakeAdapter("{not json");
    const app = await bootStore(adapter);
    expect(app.store.getState().app.hydration).toMatchObject({
      status: "failed",
      kind: "corrupt",
    });

    app.store.dispatch(themeChanged("night"));
    await settle(app);
    expect(data.get(STORAGE_KEY)).toBe("{not json");

    await resetCorruptState(app.store.dispatch, adapter);
    expect(app.store.getState().app.hydration.status).toBe("ready");
    expect(data.get(CORRUPT_BACKUP_KEY)).toBe("{not json");
    expect(data.has(STORAGE_KEY)).toBe(false);
  });

  it("refuses data from a newer schema version without touching it", async () => {
    const newer = JSON.stringify({ version: 99, savedAt: "x", data: {} });
    const { adapter, data } = createFakeAdapter(newer);
    const app = await bootStore(adapter);
    expect(app.store.getState().app.hydration).toMatchObject({
      status: "failed",
      kind: "newer-version",
    });
    expect(data.get(STORAGE_KEY)).toBe(newer);
  });

  it("reports save failures and recovers on retry", async () => {
    const { adapter, data, control } = createFakeAdapter();
    const app = await bootStore(adapter);

    control.failWrites = true;
    app.store.dispatch(themeChanged("night"));
    await settle(app);
    expect(app.store.getState().app.saveError).toBe("disk full");

    control.failWrites = false;
    app.persistence.retry();
    await app.persistence.flush();
    expect(app.store.getState().app.saveError).toBeNull();
    expect(storedTheme(data)).toBe("night");
  });
});
