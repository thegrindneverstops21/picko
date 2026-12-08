import { createEntityAdapter, createSlice, type EntityState, type PayloadAction, createAction } from '@reduxjs/toolkit';

import { tripFinished } from "../trips/tripsSlice";

export interface ShoppingList {
  id: string;
  name: string;
  accentId: string;
  iconId: string;
  createdAt: string;
  updatedAt: string;
  activeSessionId: string | null;
  sessionStartedAt?: string;
}

export const listCopied = createAction<{
  list: ShoppingList;
  items: import("../items/itemsSlice").ShoppingItem[];
}>("lists/copied");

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
  reducers: {
    listCreated(state, { payload }: PayloadAction<ShoppingList>) {
      listsAdapter.addOne(state, payload);
      state.activeListId = payload.id;
    },
    listUpdated(state, { payload }: PayloadAction<ShoppingList>) {
      listsAdapter.setOne(state, payload);
    },
    listOpened(state, { payload }: PayloadAction<string>) {
      if (state.entities[payload]) state.activeListId = payload;
    },
    listDeleted(state, { payload }: PayloadAction<string>) {
      listsAdapter.removeOne(state, payload);
      if (!state.entities[state.activeListId]) {
        state.activeListId = state.ids[0];
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(listCopied, (state, { payload }) => {
      listsAdapter.addOne(state, payload.list);
      state.activeListId = payload.list.id;
    });
    builder.addCase(tripFinished, (state, { payload }) => {
      const list = state.entities[payload.sourceListId];
      if (list?.activeSessionId !== payload.id) return;
      list.activeSessionId = null;
      delete list.sessionStartedAt;
      list.updatedAt = payload.completedAt;
    });
  },
});

export const { listCreated, listUpdated, listOpened, listDeleted } = listsSlice.actions;
export const listSelectors = listsAdapter.getSelectors((state: { lists: ListsState }) => state.lists);

export default listsSlice.reducer;