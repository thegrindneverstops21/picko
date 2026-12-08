import {
  createAction,
  createReducer,
  createSelector,
  type ThunkAction,
  type UnknownAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../../store/rootReducer";
import { createId, nowIso } from "../../utils/ids";
import { OTHER_CATEGORY_ID } from "../categories/categoriesSlice";
import { listItemsAdded } from "../items/itemsSlice";
import { selectItemsByList } from "../items/selectors";
import { MAX_QUANTITY, normalizeName } from "../items/validation";
import type { TripEntry } from "./tripsSlice";

export type Favourite = Omit<TripEntry, "purchased">;
export const productKey = (name: string) => normalizeName(name).toLowerCase();
export const favouriteToggled = createAction<Favourite>("favourites/toggled");

export const favouritesReducer = createReducer([] as Favourite[], (builder) => {
  builder.addCase(favouriteToggled, (state, { payload }) => {
    const index = state.findIndex(
      (entry) => productKey(entry.name) === productKey(payload.name),
    );
    if (index === -1) state.push(payload);
    else state.splice(index, 1);
  });
});

export const selectSuggestions = createSelector(
  [(state: RootState) => state.trips, (state: RootState) => state.favourites],
  (trips, favourites) => {
    const entries = new Map<
      string,
      Favourite & { frequency: number; recent: string; favourite: boolean }
    >();
    for (const trip of trips) {
      const picked = new Map<string, Favourite>();
      for (const { name, categoryName, quantity, purchased } of trip.items) {
        if (!purchased) continue;
        const key = productKey(name);
        const prior = picked.get(key);
        picked.set(
          key,
          prior
            ? {
                ...prior,
                quantity: Math.min(MAX_QUANTITY, prior.quantity + quantity),
              }
            : { name, categoryName, quantity },
        );
      }
      for (const [key, entry] of picked) {
        const prior = entries.get(key);
        const latest = !prior || prior.recent < trip.completedAt;
        entries.set(key, {
          ...(latest ? entry : prior),
          frequency: (prior?.frequency ?? 0) + 1,
          recent: latest ? trip.completedAt : prior.recent,
          favourite: false,
        });
      }
    }
    for (const favourite of favourites) {
      const key = productKey(favourite.name);
      entries.set(key, {
        frequency: 0,
        recent: "",
        ...favourite,
        ...entries.get(key),
        favourite: true,
      });
    }
    return [...entries.values()].sort(
      (a, b) =>
        Number(b.favourite) - Number(a.favourite) ||
        b.frequency - a.frequency ||
        b.recent.localeCompare(a.recent) ||
        a.name.localeCompare(b.name),
    );
  },
);

type AddResult = { ok: true; count: number } | { ok: false; error: string };

export const addSuggestions =
  (
    listId: string,
    keys: string[],
  ): ThunkAction<AddResult, RootState, unknown, UnknownAction> =>
  (dispatch, getState) => {
    const state = getState();
    if (!state.lists.entities[listId])
      return { ok: false, error: "Choose an available list." };
    const live = selectItemsByList(state, listId);
    const existing = new Set(
      live
        .filter((item) => !item.purchased)
        .map((item) => productKey(item.name)),
    );
    const chosen = new Set(keys);
    const selected = selectSuggestions(state).filter((entry) => {
      const key = productKey(entry.name);
      return chosen.has(key) && !existing.has(key);
    });
    if (!selected.length)
      return {
        ok: false,
        error: "Choose items that are not already on this list.",
      };
    const at = nowIso();
    const categories = Object.values(state.categories.entities);
    const firstOrder =
      live.reduce((highest, item) => Math.max(highest, item.order), -1) + 1;
    dispatch(
      listItemsAdded(
        selected.map(({ name, quantity, categoryName }, index) => ({
          id: createId("item"),
          listId,
          name,
          quantity,
          createdAt: at,
          updatedAt: at,
          categoryId:
            categories.find((category) => category.name === categoryName)?.id ??
            OTHER_CATEGORY_ID,
          purchased: false,
          purchasedAt: null,
          order: firstOrder + index,
        })),
      ),
    );
    return { ok: true, count: selected.length };
  };
