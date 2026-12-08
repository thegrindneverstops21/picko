import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import { suggestCategory, categoryKey } from "../categories/categorySuggestions";
import { categoryRemembered, OTHER_CATEGORY_ID } from "../categories/categoriesSlice";
import type { RootState } from "../../store/rootReducer";
import { createId, nowIso } from "../../utils/ids";
import {
  itemAdded,
  itemDeleted,
  itemEdited,
  itemRestored,
  itemsMerged,
  purchasedSet,
  quantitySet,
  type ShoppingItem,
} from "./itemsSlice";
import { MAX_QUANTITY, validateName, validateQuantity } from "./validation";

export type CommandResult =
  | { ok: true; name: string; merged?: boolean }
  | { ok: false; error: string; field?: "name" | "quantity" };

export interface ItemInput {
  name: string;
  quantity: string;
  categoryId?: string;
}

type Command<T> = ThunkAction<T, RootState, unknown, UnknownAction>;
type ParsedInput =
  | { ok: true; name: string; quantity: number }
  | Extract<CommandResult, { ok: false }>;

function parseInput(input: ItemInput): ParsedInput {
  const name = validateName(input.name);
  if (!name.ok) return { ok: false, error: name.error, field: "name" };
  const quantity = validateQuantity(input.quantity);
  if (!quantity.ok)
    return { ok: false, error: quantity.error, field: "quantity" };
  return { ok: true, name: name.value, quantity: quantity.value };
}

function nextOrder(state: RootState, listId: string): number {
  const orders = Object.values(state.items.entities)
    .filter((item) => item.listId === listId)
    .map((item) => item.order);
  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}

function mergeTarget(state: RootState, listId: string, name: string, categoryId: string, sourceId?: string) {
  return Object.values(state.items.entities).find((item) =>
    item.listId === listId && item.id !== sourceId && !item.purchased &&
    item.categoryId === categoryId && categoryKey(item.name) === categoryKey(name));
}

const mergeOverflow = { ok: false, error: "Combined quantity cannot exceed 999.", field: "quantity" } as const;

export const addItem =
  (listId: string, input: ItemInput): Command<CommandResult> =>
  (dispatch, getState) => {
    const parsed = parseInput(input);
    if (!parsed.ok) return parsed;
    const state = getState();
    if (!state.lists.entities[listId])
      return { ok: false, error: "That list no longer exists." };
    if (input.categoryId && !state.categories.entities[input.categoryId])
      return { ok: false, error: "Choose an available category." };
    const categoryId = input.categoryId ?? suggestCategory(state.categories, parsed.name);
    const target = mergeTarget(state, listId, parsed.name, categoryId);
    const now = nowIso();
    if (target && target.quantity + parsed.quantity > MAX_QUANTITY) return mergeOverflow;
    if (input.categoryId) dispatch(categoryRemembered({ name: categoryKey(parsed.name), id: categoryId }));
    if (target) {
      dispatch(itemsMerged({ id: target.id, quantity: target.quantity + parsed.quantity, at: now }));
      return { ok: true, name: target.name, merged: true };
    }
    dispatch(
      itemAdded({
        id: createId("item"),
        listId,
        name: parsed.name,
        quantity: parsed.quantity,
        categoryId,
        purchased: false,
        createdAt: now,
        updatedAt: now,
        purchasedAt: null,
        order: nextOrder(state, listId),
      }),
    );
    return { ok: true, name: parsed.name };
  };

export const editItem =
  (id: string, input: ItemInput): Command<CommandResult> =>
  (dispatch, getState) => {
    const parsed = parseInput(input);
    if (!parsed.ok) return parsed;
    const state = getState();
    const item = state.items.entities[id];
    if (!item)
      return { ok: false, error: "That item no longer exists." };
    if (input.categoryId && !state.categories.entities[input.categoryId])
      return { ok: false, error: "Choose an available category." };
    const categoryId = input.categoryId ?? item.categoryId;
    const target = item.purchased ? undefined : mergeTarget(state, item.listId, parsed.name, categoryId, id);
    if (target && target.quantity + parsed.quantity > MAX_QUANTITY) return mergeOverflow;
    if (input.categoryId) dispatch(categoryRemembered({ name: categoryKey(parsed.name), id: categoryId }));
    if (target) {
      dispatch(itemsMerged({ id: target.id, sourceId: id, quantity: target.quantity + parsed.quantity, at: nowIso() }));
      return { ok: true, name: target.name, merged: true };
    }
    dispatch(
      itemEdited({
        id,
        name: parsed.name,
        quantity: parsed.quantity,
        updatedAt: nowIso(),
        categoryId,
      }),
    );
    return { ok: true, name: parsed.name };
  };

export const changeQuantity =
  (id: string, delta: number): Command<void> =>
  (dispatch, getState) => {
    const item = getState().items.entities[id];
    if (!item) return;
    const quantity = item.quantity + delta;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return;
    dispatch(quantitySet({ id, quantity, updatedAt: nowIso() }));
  };

export const toggleItem =
  (id: string): Command<ShoppingItem | undefined> =>
  (dispatch, getState) => {
    const item = getState().items.entities[id];
    if (!item) return undefined;
    dispatch(purchasedSet({ id, purchased: !item.purchased, at: nowIso() }));
    return getState().items.entities[id];
  };

export const undoToggle = (expected: ShoppingItem): Command<boolean> => (dispatch, getState) => {
  if (getState().items.entities[expected.id] !== expected) return false;
  dispatch(toggleItem(expected.id));
  return true;
};

/** Returns the removed item so the UI can offer undo. */
export const deleteItem =
  (id: string): Command<ShoppingItem | null> =>
  (dispatch, getState) => {
    const item = getState().items.entities[id];
    if (!item) return null;
    dispatch(itemDeleted(id));
    return item;
  };

export const restoreItem =
  (item: ShoppingItem): Command<CommandResult> =>
  (dispatch, getState) => {
    const { items, lists, categories } = getState();
    if (!lists.entities[item.listId])
      return { ok: false, error: "That list no longer exists." };
    if (items.entities[item.id])
      return { ok: false, error: "That item is already on the list." };

    dispatch(itemRestored({
      ...item,
      categoryId: categories.entities[item.categoryId]
        ? item.categoryId
        : OTHER_CATEGORY_ID,
    }));
    return { ok: true, name: item.name };
  };
