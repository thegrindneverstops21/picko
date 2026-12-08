import { createListenerMiddleware } from "@reduxjs/toolkit";
import type { RootState } from "../store/rootReducer";
import { CURRENT_VERSION } from "./migrations";
import { PERSISTED_KEYS, type PersistedData } from "./persistedTypes";
import {
  createSerialWriter,
  serializeEnvelope,
  STORAGE_KEY,
  type StorageAdapter,
} from "./storage";

/** Writes are enabled only after hydration succeeds, so we never clobber unread data. */
function shouldPersist(current: RootState, previous: RootState): boolean {
  if (current.app.hydration.status !== "ready") return false;
  return PERSISTED_KEYS.some((key) => current[key] !== previous[key]);
}

function serializeState(state: RootState): string {
  const data: PersistedData = {
    categories: state.categories,
    preferences: state.preferences,
    lists: state.lists,
    items: state.items,
    trips: state.trips,
    favourites: state.favourites,
  };
  return serializeEnvelope(CURRENT_VERSION, data);
}
export function createPersistence(
  adapter: StorageAdapter,
  onResult: (error: Error | null) => void,
) {
  const writer = createSerialWriter(
    (value) => adapter.setItem(STORAGE_KEY, value),
    onResult,
  );
  const listener = createListenerMiddleware();

  listener.startListening({
    predicate: (_action, current, previous) =>
      shouldPersist(current as RootState, previous as RootState),
    effect: (_action, api) => {
      writer.schedule(serializeState(api.getState() as RootState));
    },
  });

  return {
    middleware: listener.middleware,
    flush: writer.flush,
    retry: writer.retry,
  };
}
