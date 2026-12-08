import {
  buildCategoriesState,
  DEFAULT_CATEGORIES,
  OTHER_CATEGORY_ID,
  type CategoriesState,
  type Category,
  type CategoryColorToken,
} from "../features/categories/categoriesSlice";
import {
  buildItemsState,
  type ItemsState,
  type ShoppingItem,
} from "../features/items/itemsSlice";
import { isValidQuantity, validateName } from "../features/items/validation";
import {
  buildListsState,
  DEFAULT_LIST,
  DEFAULT_LIST_ID,
  type ListsState,
  type ShoppingList,
} from "../features/lists/listsSlice";
import {
  initialPreferences,
  type Preferences,
  type ReduceMotion,
} from "../features/preferences/preferencesSlice";
import { isThemeId } from "../design/themeIds";
import { isRecord } from "../utils/guards";
import { productKey, type Favourite } from "../features/trips/pickAgain";
import type { ShoppingTrip } from "../features/trips/tripsSlice";
import type { PersistedData } from "./persistedTypes";

const COLOR_TOKENS: readonly string[] = ["primary", "accent", "support"];

function entitiesOf(raw: unknown): unknown[] {
  return isRecord(raw) && isRecord(raw.entities)
    ? Object.values(raw.entities)
    : [];
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    typeof value.iconId === "string" &&
    COLOR_TOKENS.includes(value.colorToken as CategoryColorToken) &&
    typeof value.isCustom === "boolean"
  );
}

/** Built-ins always come from code; only valid custom categories are kept. */
function sanitizeCategories(raw: unknown): CategoriesState {
  const custom = entitiesOf(raw)
    .filter(isCategory)
    .filter((category) => category.isCustom);
  const categories = [...DEFAULT_CATEGORIES, ...custom];
  const overrides = isRecord(raw) && isRecord(raw.overrides)
    ? Object.fromEntries(Object.entries(raw.overrides).filter(([key, id]) =>
      key.startsWith("item:") && categories.some((category) => category.id === id)))
    : {};
  return buildCategoriesState(categories, overrides as Record<string, string>);
}

const booleanOr = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback;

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

function isShoppingList(value: unknown): value is ShoppingList {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    typeof value.accentId === "string" &&
    typeof value.iconId === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    (value.activeSessionId === null ||
      typeof value.activeSessionId === "string")
  );
}

function sanitizeLists(raw: unknown): ListsState {
  const byId = new Map<string, ShoppingList>();
  entitiesOf(raw)
    .filter(isShoppingList)
    .forEach((list) => byId.set(list.id, list));
  if (byId.size === 0) byId.set(DEFAULT_LIST_ID, DEFAULT_LIST);
  const stored = isRecord(raw) ? raw.activeListId : undefined;
  const activeListId =
    typeof stored === "string" && byId.has(stored) ? stored : (byId.keys().next().value ?? DEFAULT_LIST_ID);
  return buildListsState([...byId.values()], activeListId);
}

function toItem(
  value: unknown,
  lists: ListsState,
  categories: CategoriesState,
): ShoppingItem | null {
  if (!isRecord(value) || !isNonEmptyString(value.id)) return null;
  if (typeof value.listId !== "string" || !lists.entities[value.listId])
    return null;
  const name = validateName(typeof value.name === "string" ? value.name : "");
  if (!name.ok || !isValidQuantity(value.quantity)) return null;
  if (typeof value.purchased !== "boolean" || !Number.isFinite(value.order))
    return null;
  const categoryId =
    typeof value.categoryId === "string" &&
    categories.entities[value.categoryId]
      ? value.categoryId
      : OTHER_CATEGORY_ID;
  return {
    id: value.id,
    listId: value.listId,
    name: name.value,
    quantity: value.quantity,
    categoryId,
    purchased: value.purchased,
    createdAt:
      typeof value.createdAt === "string"
        ? value.createdAt
        : new Date(0).toISOString(),
    updatedAt:
      typeof value.updatedAt === "string"
        ? value.updatedAt
        : new Date(0).toISOString(),
    purchasedAt:
      value.purchased && typeof value.purchasedAt === "string"
        ? value.purchasedAt
        : null,
    order: value.order as number,
  };
}

/** Drops items that break referential integrity or fail validation. */
function sanitizeItems(
  raw: unknown,
  lists: ListsState,
  categories: CategoriesState,
): ItemsState {
  const items = entitiesOf(raw)
    .map((value) => toItem(value, lists, categories))
    .filter((item): item is ShoppingItem => item !== null);
  return buildItemsState(items);
}

function isFavourite(item: unknown): item is Favourite {
  return isRecord(item) && typeof item.name === "string" && validateName(item.name).ok &&
    isValidQuantity(item.quantity) && typeof item.categoryName === "string";
}

function isTrip(value: unknown): value is ShoppingTrip {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length === 0) return false;
  return isNonEmptyString(value.id) && isNonEmptyString(value.sourceListId) &&
    isNonEmptyString(value.listName) && typeof value.accentId === "string" &&
    typeof value.iconId === "string" && typeof value.startedAt === "string" &&
    typeof value.completedAt === "string" && Number.isFinite(Date.parse(value.completedAt)) &&
    value.items.every((item: unknown) => isRecord(item) &&
      typeof item.name === "string" && validateName(item.name).ok &&
      isValidQuantity(item.quantity) && typeof item.categoryName === "string" &&
      typeof item.purchased === "boolean");
}

export function parsePersistedData(raw: unknown): PersistedData | null {
  if (!isRecord(raw)) return null;
  const categories = sanitizeCategories(raw.categories);
  const lists = sanitizeLists(raw.lists);
  return {
    categories,
    preferences: sanitizePreferences(raw.preferences),
    lists,
    items: sanitizeItems(raw.items, lists, categories),
    favourites: Array.isArray(raw.favourites) ? [...new Map(raw.favourites.filter(isFavourite).map((entry) => [productKey(entry.name), entry])).values()] : [],
    trips: Array.isArray(raw.trips) ? [...new Map(raw.trips.filter(isTrip).map((trip) => [trip.id, trip])).values()] : [],
  };
}
