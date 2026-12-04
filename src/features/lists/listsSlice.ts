import { createEntityAdapter, createSlice, type EntityState } from '@reduxjs/toolkit';

export interface ShoppingList {
  id: string;
  name: string;
  accentId: string;
  iconId: string;
  createdAt: string;
  updatedAt: string;
  activeSessionId: string | null;
}

export type ListsState = EntityState<ShoppingList, string> & { activeListId: string };

export const DEFAULT_LIST_ID = 'list_default';
const SEED_TIMESTAMP = new Date(0).toISOString();

export const DEFAULT_LIST: ShoppingList = {
  id: DEFAULT_LIST_ID,
  name: 'My list',
  accentId: 'sunshine',
  iconId: 'shopping-basket',
  createdAt: SEED_TIMESTAMP,
  updatedAt: SEED_TIMESTAMP,
  activeSessionId: null,
};

const listsAdapter = createEntityAdapter<ShoppingList>();

export function buildListsState(lists: readonly ShoppingList[], activeListId: string): ListsState {
  return { ...listsAdapter.setAll(listsAdapter.getInitialState(), lists), activeListId };
}

const listsSlice = createSlice({
  name: 'lists',
  initialState: buildListsState([DEFAULT_LIST], DEFAULT_LIST_ID),
  reducers: {},
});

export default listsSlice.reducer;