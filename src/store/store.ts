import { configureStore } from "@reduxjs/toolkit";
import { saveFailed, saveSucceeded } from "@/features/app/appSlice";
import { createPersistence } from "@/persistence/midlleware";
import type { StorageAdapter } from "@/persistence/storage";
import { rootReducer } from "./rootReducer";

export function createAppStore(adapter: StorageAdapter) {
  const persistence = createPersistence(adapter, (error) => {
    store.dispatch(error ? saveFailed(error.message) : saveSucceeded());
  });
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().prepend(persistence.middleware),
  });
  return { store, persistence };
}

export type AppStore = ReturnType<typeof createAppStore>["store"];
export type AppDispatch = AppStore["dispatch"];
