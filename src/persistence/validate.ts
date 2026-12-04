import {
  buildCategoriesState,
  DEFAULT_CATEGORIES,
  type CategoriesState,
  type Category,
  type CategoryColorToken,
} from "../features/categories/categoriesSlice";
import {
  initialPreferences,
  type Preferences,
  type ReduceMotion,
} from "../features/preferences/preferencesSlice";
import { isThemeId } from "../design/themeIds";
import { isRecord } from "../utils/guards";
import type { PersistedData } from "./persistedTypes";

const COLOR_TOKENS: readonly string[] = ["primary", "accent", "support"];

function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.iconId === "string" &&
    COLOR_TOKENS.includes(value.colorToken as CategoryColorToken) &&
    typeof value.isCustom === "boolean"
  );
}

/** Built-ins always come from code; only valid custom categories are kept. */
function sanitizeCategories(raw: unknown): CategoriesState {
  const stored =
    isRecord(raw) && isRecord(raw.entities)
      ? Object.values(raw.entities).filter(isCategory)
      : [];
  const custom = stored.filter((category) => category.isCustom);
  return buildCategoriesState([...DEFAULT_CATEGORIES, ...custom]);
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function reduceMotionOr(value: unknown): ReduceMotion {
  return value === "system" || typeof value === "boolean"
    ? value
    : initialPreferences.reduceMotion;
}

function sanitizePreferences(raw: unknown): Preferences {
  if (!isRecord(raw)) return initialPreferences;
  return {
    themeId: isThemeId(raw.themeId) ? raw.themeId : initialPreferences.themeId,
    hapticsEnabled: booleanOr(
      raw.hapticsEnabled,
      initialPreferences.hapticsEnabled,
    ),
    reduceMotion: reduceMotionOr(raw.reduceMotion),
    keepScreenAwake: booleanOr(
      raw.keepScreenAwake,
      initialPreferences.keepScreenAwake,
    ),
  };
}

export function parsePersistedData(raw: unknown): PersistedData | null {
  if (!isRecord(raw)) return null;
  return {
    categories: sanitizeCategories(raw.categories),
    preferences: sanitizePreferences(raw.preferences),
  };
}
