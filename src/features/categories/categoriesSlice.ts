import {
  createEntityAdapter,
  createSlice,
  type EntityState,
} from "@reduxjs/toolkit";

export type CategoryColorToken = "primary" | "accent" | "support";

export interface Category {
  id: string;
  name: string;
  iconId: string;
  colorToken: CategoryColorToken;
  isCustom: boolean;
}

export type CategoriesState = EntityState<Category, string>;

export const OTHER_CATEGORY_ID = "cat_other";

export const DEFAULT_CATEGORIES: readonly Category[] = [
  {
    id: "cat_produce",
    name: "Produce",
    iconId: "carrot",
    colorToken: "support",
    isCustom: false,
  },
  {
    id: "cat_dairy",
    name: "Dairy & eggs",
    iconId: "milk",
    colorToken: "primary",
    isCustom: false,
  },
  {
    id: "cat_bakery",
    name: "Bakery",
    iconId: "croissant",
    colorToken: "accent",
    isCustom: false,
  },
  {
    id: "cat_meat",
    name: "Meat & fish",
    iconId: "fish",
    colorToken: "accent",
    isCustom: false,
  },
  {
    id: "cat_pantry",
    name: "Pantry",
    iconId: "wheat",
    colorToken: "primary",
    isCustom: false,
  },
  {
    id: "cat_drinks",
    name: "Drinks",
    iconId: "cup-soda",
    colorToken: "support",
    isCustom: false,
  },
  {
    id: "cat_frozen",
    name: "Frozen",
    iconId: "snowflake",
    colorToken: "support",
    isCustom: false,
  },
  {
    id: "cat_household",
    name: "Household",
    iconId: "spray-can",
    colorToken: "primary",
    isCustom: false,
  },
  {
    id: "cat_personal",
    name: "Personal care",
    iconId: "sparkles",
    colorToken: "accent",
    isCustom: false,
  },
  {
    id: "cat_snacks",
    name: "Snacks",
    iconId: "cookie",
    colorToken: "accent",
    isCustom: false,
  },
  {
    id: OTHER_CATEGORY_ID,
    name: "Other",
    iconId: "shopping-basket",
    colorToken: "primary",
    isCustom: false,
  },
];

const categoriesAdapter = createEntityAdapter<Category>();

export function buildCategoriesState(
  categories: readonly Category[],
): CategoriesState {
  return categoriesAdapter.setAll(
    categoriesAdapter.getInitialState(),
    categories,
  );
}

const categoriesSlice = createSlice({
  name: "categories",
  initialState: buildCategoriesState(DEFAULT_CATEGORIES),
  reducers: {},
});

export const categorySelectors = categoriesAdapter.getSelectors(
  (state: { categories: CategoriesState }) => state.categories,
);
export default categoriesSlice.reducer;
