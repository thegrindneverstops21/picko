import { hydrationFailed, hydrationStarted } from "../features/app/appSlice";
import type { AppDispatch } from "../store/store";
import { hydrated } from "./action";
import { migrateEnvelope } from "./migrations";
import {
  CORRUPT_BACKUP_KEY,
  loadEnvelope,
  STORAGE_KEY,
  type Envelope,
  type StorageAdapter,
} from "./storage";
import { parsePersistedData } from "./validate";

function applyEnvelope(dispatch: AppDispatch, envelope: Envelope): void {
  const migrated = migrateEnvelope(envelope);
  if (!migrated.ok) {
    dispatch(
      hydrationFailed({ kind: migrated.kind, message: migrated.message }),
    );
    return;
  }
  const data = parsePersistedData(migrated.data);
  if (!data) {
    dispatch(
      hydrationFailed({ kind: "corrupt", message: "Saved data is not valid." }),
    );
    return;
  }
  dispatch(hydrated(data));
}

export async function hydrateStore(
  dispatch: AppDispatch,
  adapter: StorageAdapter,
): Promise<void> {
  dispatch(hydrationStarted());
  const result = await loadEnvelope(adapter);
  switch (result.status) {
    case "missing":
      dispatch(hydrated(null));
      return;
    case "error":
      dispatch(
        hydrationFailed({ kind: "read-error", message: result.message }),
      );
      return;
    case "corrupt":
      dispatch(
        hydrationFailed({
          kind: "corrupt",
          message: "Saved data could not be read.",
        }),
      );
      return;
    case "ok":
      applyEnvelope(dispatch, result.envelope);
  }
}

/** User-confirmed recovery: keep a backup of the bad data, then start fresh. */
export async function resetCorruptState(
  dispatch: AppDispatch,
  adapter: StorageAdapter,
): Promise<void> {
  const raw = await adapter.getItem(STORAGE_KEY);
  if (raw !== null) await adapter.setItem(CORRUPT_BACKUP_KEY, raw);
  await adapter.removeItem(STORAGE_KEY);
  await hydrateStore(dispatch, adapter);
}
