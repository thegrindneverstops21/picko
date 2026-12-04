import type { CategoriesState } from "@/features/categories/categoriesSlice";
import type { Preferences } from "@/features/preferences/preferencesSlice";

export interface PersistedData {
    categories: CategoriesState;
    preferences: Preferences;
}

export  const PERSISTED_KEYS = ["categories", "preferences"] as const satisfies readonly (keyof PersistedData)[];