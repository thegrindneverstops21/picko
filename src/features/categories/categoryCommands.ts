import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "../../store/rootReducer";
import { createId } from "../../utils/ids";
import { normalizeName } from "../items/validation";
import { categoryRemoved, categorySaved } from "./categoriesSlice";

type Result = { ok: true } | { ok: false; error: string };
type Command = ThunkAction<Result, RootState, unknown, UnknownAction>;

export const saveCategory = (raw: string, id?: string): Command => (dispatch, getState) => {
  const { entities } = getState().categories;
  const name = normalizeName(raw);
  if (!name || name.length > 60) return { ok: false, error: "Enter a category name from 1 to 60 characters." };
  if (id && !entities[id]?.isCustom) return { ok: false, error: "Only custom categories can be renamed." };
  if (Object.values(entities).some((entry) => entry.id !== id && entry.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, error: "This category already exists." };
  }
  dispatch(categorySaved({ id: id ?? createId("cat"), name, isCustom: true, iconId: "shopping-basket", colorToken: "support" }));
  return { ok: true };
};

export const deleteCategory = (id: string): Command => (dispatch, getState) => {
  if (!getState().categories.entities[id]?.isCustom)
    return { ok: false, error: "Only custom categories can be deleted." };
  dispatch(categoryRemoved(id));
  return { ok: true };
};
