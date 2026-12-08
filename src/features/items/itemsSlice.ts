import {
  createEntityAdapter,
  createSlice,
  type EntityState,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { categoryRemoved, OTHER_CATEGORY_ID } from "../categories/categoriesSlice";
import { listCopied, listDeleted } from "../lists/listsSlice";

export interface ShoppingItem {
  id: string;
  listId: string;
  name: string;
  quantity: number;
  categoryId: string;
  purchased: boolean;
  createdAt: string;
  updatedAt: string;
  purchasedAt: string | null;
  order: number;
}

export type ItemsState = EntityState<ShoppingItem, string>;

const itemsAdapter = createEntityAdapter<ShoppingItem>();

export function buildItemsState(items: readonly ShoppingItem[]): ItemsState {
  return itemsAdapter.setAll(itemsAdapter.getInitialState(), items);
}

const itemsSlice = createSlice({
  name: "items",
  initialState: itemsAdapter.getInitialState(),
  reducers: {
    itemAdded(state, action: PayloadAction<ShoppingItem>) {
      itemsAdapter.addOne(state, action.payload);
    },
    itemRestored(state, action: PayloadAction<ShoppingItem>) {
      if (!state.entities[action.payload.id])
        itemsAdapter.addOne(state, action.payload);
    },
    itemEdited(
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        quantity: number;
        updatedAt: string;
        categoryId?: string;
      }>,
    ) {
      const { id, name, quantity, updatedAt, categoryId } = action.payload;
      const item = state.entities[id];
      if (!item) return;
      item.name = name;
      if (categoryId) item.categoryId = categoryId;
      item.quantity = quantity;
      item.updatedAt = updatedAt;
    },
    quantitySet(
      state,
      action: PayloadAction<{
        id: string;
        quantity: number;
        updatedAt: string;
      }>,
    ) {
      const item = state.entities[action.payload.id];
      if (!item) return;
      item.quantity = action.payload.quantity;
      item.updatedAt = action.payload.updatedAt;
    },
    purchasedSet(
      state,
      action: PayloadAction<{ id: string; purchased: boolean; at: string }>,
    ) {
      const item = state.entities[action.payload.id];
      if (!item) return;
      item.purchased = action.payload.purchased;
      item.purchasedAt = action.payload.purchased ? action.payload.at : null;
      item.updatedAt = action.payload.at;
    },
    listItemsAdded(state, { payload }: PayloadAction<ShoppingItem[]>) {
      itemsAdapter.addMany(state, payload);
    },
    listPrepared(state, { payload }: PayloadAction<{ listId: string; carry: boolean; at: string }>) {
      const picked = state.ids.filter((id) => state.entities[id].listId === payload.listId && state.entities[id].purchased);
      if (payload.carry) {
        itemsAdapter.removeMany(state, picked);
        return;
      }
      for (const id of picked) {
        itemsAdapter.updateOne(state, { id, changes: { purchased: false, purchasedAt: null, updatedAt: payload.at } });
      }
    },
    itemsMerged(state, { payload }: PayloadAction<{ id: string; sourceId?: string; quantity: number; at: string }>) {
      itemsAdapter.updateOne(state, { id: payload.id, changes: { quantity: payload.quantity, updatedAt: payload.at } });
      if (payload.sourceId) itemsAdapter.removeOne(state, payload.sourceId);
    },
    itemDeleted(state, action: PayloadAction<string>) {
      itemsAdapter.removeOne(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(categoryRemoved, (state, { payload }) => {
      for (const id of state.ids) {
        if (state.entities[id].categoryId === payload) state.entities[id].categoryId = OTHER_CATEGORY_ID;
      }
    });
    builder.addCase(listCopied, (state, { payload }) => { itemsAdapter.addMany(state, payload.items); });
    builder.addCase(listDeleted, (state, { payload }) => {
      const removed = state.ids.filter((id) => state.entities[id].listId === payload);
      itemsAdapter.removeMany(state, removed);
    });
  },
});

export const {
  itemAdded,
  itemRestored,
  itemEdited,
  quantitySet,
  purchasedSet,
  itemDeleted,
  itemsMerged,
  listItemsAdded,
  listPrepared,
} = itemsSlice.actions;
export default itemsSlice.reducer;
