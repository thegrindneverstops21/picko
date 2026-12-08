import { normalizeName } from "../items/validation";
import { OTHER_CATEGORY_ID, type CategoriesState } from "./categoriesSlice";

const products: Record<string, string> = {
  apples: "cat_produce", bananas: "cat_produce", eggs: "cat_dairy",
  milk: "cat_dairy", bread: "cat_bakery", chicken: "cat_meat",
  "maize meal": "cat_pantry", samp: "cat_pantry", rooibos: "cat_drinks",
  "frozen peas": "cat_frozen", "dishwashing liquid": "cat_household",
  toothpaste: "cat_personal", biscuits: "cat_snacks",
};

export const categoryKey = (name: string) => `item:${normalizeName(name).toLowerCase()}`;
export const suggestCategory = (categories: CategoriesState, name: string) =>
  categories.overrides[categoryKey(name)] ??
  (Object.hasOwn(products, normalizeName(name).toLowerCase())
    ? products[normalizeName(name).toLowerCase()]
    : OTHER_CATEGORY_ID);

export const suggestNames = (name: string) => {
  const prefix = normalizeName(name).toLowerCase();
  return prefix ? Object.keys(products).filter((product) => product.startsWith(prefix) && product !== prefix).slice(0, 3) : [];
};
