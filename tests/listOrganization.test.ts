/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */

import { deleteCategory, saveCategory } from "../src/features/categories/categoryCommands";
import { addItem, editItem, toggleItem } from "../src/features/items/itemsCommands";
import { selectItemsByList } from "../src/features/items/selectors";
import { removeList, saveList, startShopping } from "../src/features/lists/listCommands";
import { DEFAULT_LIST_ID } from "../src/features/lists/listsSlice";
import { hydrateStore } from "../src/persistence/hydration";
import { createAppStore } from "../src/store/store";

async function setup() {
  const values = new Map<string, string>();
  const adapter = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => { values.set(key, value); },
    removeItem: async (key: string) => { values.delete(key); },
  };
  const app = createAppStore(adapter);
  await hydrateStore(app.store.dispatch, adapter);
  return { ...app, adapter };
}

it("isolates lists, resumes a session, and deletes the active list with its items", async () => {
  const { store, persistence, adapter } = await setup();
  const result = store.dispatch(saveList("  Weekly  shop ", "fresh", "house"));
  if (!result.ok) throw new Error(result.error);
  expect(store.dispatch(startShopping(result.id))).toMatchObject({ ok: false });
  store.dispatch(addItem(DEFAULT_LIST_ID, { name: "bread", quantity: "1" }));
  store.dispatch(addItem(result.id, { name: "bread", quantity: "1" }));
  expect(store.getState().lists.entities[result.id]?.name).toBe("Weekly shop");
  expect(store.dispatch(saveList("Weekend", "tangerine", "shopping-bag", result.id))).toEqual(result);
  const items = () => selectItemsByList(store.getState(), result.id);
  store.dispatch(startShopping(result.id));
  const session = store.getState().lists.entities[result.id].activeSessionId;
  expect(session).toBeTruthy();
  store.dispatch(startShopping(result.id));
  expect(store.getState().lists.entities[result.id].activeSessionId).toBe(session);
  expect(items()).toHaveLength(1);

  await persistence.flush();
  const reopened = createAppStore(adapter);
  await hydrateStore(reopened.store.dispatch, adapter);
  expect(reopened.store.getState().lists.entities[result.id]).toMatchObject({
    activeSessionId: session, sessionStartedAt: expect.any(String),
  });
  reopened.store.dispatch(removeList(result.id));
  expect(reopened.store.getState().lists.activeListId).toBe(DEFAULT_LIST_ID);
  expect(selectItemsByList(reopened.store.getState(), result.id)).toEqual([]);
  expect(selectItemsByList(reopened.store.getState(), DEFAULT_LIST_ID)).toHaveLength(1);
});

it("merges exact compatible names, rejects overflow, and keeps picked rows separate", async () => {
  const { store } = await setup();
  const items = () => selectItemsByList(store.getState(), DEFAULT_LIST_ID);
  const add = (name: string, quantity: string, categoryId?: string) =>
    store.dispatch(addItem(DEFAULT_LIST_ID, { name, quantity, categoryId }));
  add("Maize meal", "990");
  expect(add(" maize   MEAL ", "9")).toMatchObject({ merged: true });
  expect(add("maize meal", "1")).toMatchObject({ ok: false, field: "quantity" });
  expect(items()).toEqual([expect.objectContaining({ name: "Maize meal", quantity: 999, categoryId: "cat_pantry" })]);
  store.dispatch(toggleItem(items()[0].id));
  add("maize meal", "1");
  add("maize meal", "1", "cat_other");
  add("samp", "1");
  expect(store.dispatch(editItem(items()[3].id, { name: "maize meal", quantity: "2" }))).toMatchObject({ merged: true });
  expect(items().map(({ quantity, purchased }) => [quantity, purchased])).toEqual([[999, true], [3, false], [1, false]]);
});

it("remembers category corrections across hydration and reassigns deleted categories", async () => {
  const { store, persistence, adapter } = await setup();
  expect(store.dispatch(saveCategory(" Market "))).toEqual({ ok: true });
  expect(store.dispatch(saveCategory("market"))).toMatchObject({ ok: false });
  const custom = Object.values(store.getState().categories.entities).find((entry) => entry.isCustom)!;
  store.dispatch(addItem(DEFAULT_LIST_ID, { name: "Milk", quantity: "1", categoryId: custom.id }));
  await persistence.flush();
  const reopened = createAppStore(adapter);
  await hydrateStore(reopened.store.dispatch, adapter);
  expect(reopened.store.dispatch(addItem(DEFAULT_LIST_ID, { name: "milk", quantity: "2" }))).toMatchObject({ merged: true });
  expect(reopened.store.dispatch(deleteCategory(custom.id))).toEqual({ ok: true });
  expect(reopened.store.dispatch(deleteCategory("cat_other"))).toMatchObject({ ok: false });
  expect(selectItemsByList(reopened.store.getState(), DEFAULT_LIST_ID)[0]).toMatchObject({
    categoryId: "cat_other", quantity: 3,
  });
});
