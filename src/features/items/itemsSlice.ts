import {
  createEntityAdapter,
  createSlice,
  type EntityState,
  type PayloadAction,
} from "@reduxjs/toolkit";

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
      }>,
    ) {
      const { id, name, quantity, updatedAt } = action.payload;
      const item = state.entities[id];
      if (!item) return;
      item.name = name;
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
    itemDeleted(state, action: PayloadAction<string>) {
      itemsAdapter.removeOne(state, action.payload);
    },
  },
});

export const {
  itemAdded,
  itemRestored,
  itemEdited,
  quantitySet,
  purchasedSet,
  itemDeleted,
} = itemsSlice.actions;
export default itemsSlice.reducer;
