import { combineReducers, type UnknownAction } from "@reduxjs/toolkit";
import appReducer from "../features/app/appSlice";
import categoriesReducer from "../features/categories/categoriesSlice";
import itemsReducer from "../features/items/itemsSlice";
import listsReducer from "../features/lists/listsSlice";
import preferencesReducer from "../features/preferences/preferencesSlice";
import { hydrated } from "../persistence/action";

const combined = combineReducers({
  app: appReducer,
  categories: categoriesReducer,
  preferences: preferencesReducer,
  lists: listsReducer,
  items: itemsReducer,
});

export type RootState = ReturnType<typeof combined>;

export function rootReducer(
  state: RootState | undefined,
  action: UnknownAction,
): RootState {
  const next = combined(state, action);
  if (!hydrated.match(action) || action.payload === null) return next;
  return { ...next, ...action.payload };
}
