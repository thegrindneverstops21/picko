import { createAction, createReducer } from "@reduxjs/toolkit";

export interface TripEntry {
  name: string;
  quantity: number;
  categoryName: string;
  purchased: boolean;
}

export interface ShoppingTrip {
  id: string;
  sourceListId: string;
  listName: string;
  iconId: string;
  accentId: string;
  startedAt: string;
  completedAt: string;
  items: TripEntry[];
}

export const tripFinished = createAction<ShoppingTrip>("trips/finished");
export type TripsState = ShoppingTrip[];

export default createReducer([] as TripsState, (builder) => {
  builder.addCase(tripFinished, (state, { payload }) => {
    state.unshift(payload);
  });
});
