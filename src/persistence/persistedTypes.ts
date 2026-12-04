import type { CategoriesState } from "../features/categories/categoriesSlice";
import type { ItemsState } from "../features/items/itemsSlice";
import type { ListsState } from "../features/lists/listsSlice";
import type { Preferences } from "../features/preferences/preferencesSlice";

export interface PersistedData {
  categories: CategoriesState;
  preferences: Preferences;
  lists: ListsState;
  items: ItemsState;
}

export const PERSISTED_KEYS = [
  "categories",
  "preferences",
  "lists",
  "items",
] as const satisfies readonly (keyof PersistedData)[];
