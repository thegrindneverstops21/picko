import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../store/rootReducer";

const selectEntities = (state: RootState) => state.items.entities;
const selectListId = (_state: RootState, listId: string) => listId;

export const selectItemsByList = createSelector(
  [selectEntities, selectListId],
  (entities, listId) =>
    Object.values(entities)
      .filter((item) => item.listId === listId)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)),
);

export const selectProgress = createSelector([selectItemsByList], (items) => {
  const total = items.length;
  const purchased = items.filter((item) => item.purchased).length;
  return {
    purchased,
    total,
    percent: total === 0 ? 0 : Math.round((purchased / total) * 100),
  };
});
