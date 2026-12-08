import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "../../store/rootReducer";
import { createId, nowIso } from "../../utils/ids";
import { OTHER_CATEGORY_ID } from "../categories/categoriesSlice";
import { listPrepared, type ShoppingItem } from "../items/itemsSlice";
import { selectItemsByList } from "../items/selectors";
import { listCopied } from "../lists/listsSlice";
import { LIST_ACCENTS, LIST_ICONS } from "../lists/listCommands";
import { tripFinished, type TripEntry } from "./tripsSlice";

type Result = { ok: true; id: string } | { ok: false; error: string };
type Command = ThunkAction<Result, RootState, unknown, UnknownAction>;

export const finishTrip =
  (listId: string, sessionId: string, allowPartial = false): Command =>
  (dispatch, getState) => {
    const state = getState();
    const list = state.lists.entities[listId];
    if (
      !list ||
      !sessionId ||
      list.activeSessionId !== sessionId ||
      state.trips.some((trip) => trip.id === sessionId)
    ) {
      return {
        ok: false,
        error: "This shopping session has already closed or is unavailable.",
      };
    }
    const items = selectItemsByList(state, listId);
    if (!items.length)
      return { ok: false, error: "Add an item before finishing." };
    if (!allowPartial && items.some((item) => !item.purchased)) {
      return { ok: false, error: "Confirm saving a partial trip." };
    }
    dispatch(
      tripFinished({
        id: sessionId,
        sourceListId: listId,
        listName: list.name,
        accentId: list.accentId,
        iconId: list.iconId,
        startedAt: list.sessionStartedAt ?? list.updatedAt,
        completedAt: nowIso(),
        items: items.map(({ name, quantity, categoryId, purchased }) => ({
          name,
          quantity,
          purchased,
          categoryName: state.categories.entities[categoryId]?.name ?? "Other",
        })),
      }),
    );
    return { ok: true, id: sessionId };
  };

export const prepareList =
  (listId: string, carry = false): Command =>
  (dispatch, getState) => {
    const list = getState().lists.entities[listId];
    if (!list || list.activeSessionId)
      return {
        ok: false,
        error: "Close the current trip before preparing this list.",
      };
    dispatch(listPrepared({ listId, carry, at: nowIso() }));
    return { ok: true, id: listId };
  };

export const createFromEntries =
  (
    name: string,
    entries: TripEntry[],
    accent = "sunshine",
    icon = "shopping-basket",
  ): Command =>
  (dispatch, getState) => {
    const categories = Object.values(getState().categories.entities);
    const at = nowIso();
    const id = createId("list");
    const list = {
      id,
      name,
      createdAt: at,
      updatedAt: at,
      activeSessionId: null,
      accentId:
        LIST_ACCENTS.find((option) => option === accent) ?? LIST_ACCENTS[0],
      iconId: LIST_ICONS.find((option) => option === icon) ?? LIST_ICONS[0],
    };
    const items: ShoppingItem[] = entries.map((entry, order) => ({
      id: createId("item"),
      listId: id,
      name: entry.name,
      quantity: entry.quantity,
      categoryId:
        categories.find((category) => category.name === entry.categoryName)
          ?.id ?? OTHER_CATEGORY_ID,
      purchased: false,
      purchasedAt: null,
      createdAt: at,
      updatedAt: at,
      order,
    }));
    dispatch(listCopied({ list, items }));
    return { ok: true, id };
  };

export const reuseTrip =
  (id: string): Command =>
  (dispatch, getState) => {
    const trip = getState().trips.find((entry) => entry.id === id);
    if (!trip) return { ok: false, error: "This trip is unavailable." };
    return dispatch(
      createFromEntries(trip.listName, trip.items, trip.accentId, trip.iconId),
    );
  };
