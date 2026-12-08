import type { CategoriesState } from "../features/categories/categoriesSlice";
import type { ItemsState } from "../features/items/itemsSlice";
import type { ListsState } from "../features/lists/listsSlice";
import type { Preferences } from "../features/preferences/preferencesSlice";

import type { TripsState } from "../features/trips/tripsSlice";

import type { Favourite } from "../features/trips/pickAgain";

export interface PersistedData {
  categories: CategoriesState;
  preferences: Preferences;
  lists: ListsState;
  items: ItemsState;
  trips: TripsState;
  favourites: Favourite[];
}

export const PERSISTED_KEYS = [
  "categories",
  "preferences",
  "lists",
  "items",
  "trips",
  "favourites",
] as const satisfies readonly (keyof PersistedData)[];
