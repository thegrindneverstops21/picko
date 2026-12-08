import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "../../store/rootReducer";
import { createId, nowIso } from "../../utils/ids";
import { selectItemsByList } from "../items/selectors";
import { normalizeName } from "../items/validation";
import {
  DEFAULT_LIST,
  listCreated,
  listDeleted,
  listOpened,
  listUpdated,
} from "./listsSlice";

export const LIST_ACCENTS = ["sunshine", "fresh", "tangerine"] as const;
export const LIST_ICONS = ["shopping-basket", "shopping-bag", "house"] as const;

type Result = { ok: true; id: string } | { ok: false; error: string };
type Command = ThunkAction<Result, RootState, unknown, UnknownAction>;

export const saveList =
  (name: string, accentId: string, iconId: string, id?: string): Command =>
  (dispatch, getState) => {
    const normalized = normalizeName(name);
    if (!normalized || normalized.length > 60) {
      return { ok: false, error: "Enter a list name from 1 to 60 characters." };
    }
    if (
      !LIST_ACCENTS.some((option) => option === accentId) ||
      !LIST_ICONS.some((option) => option === iconId)
    ) {
      return { ok: false, error: "Choose an available accent and icon." };
    }
    const existing = id ? getState().lists.entities[id] : undefined;
    if (id && !existing)
      return { ok: false, error: "This list no longer exists." };
    const now = nowIso();
    const list = {
      ...DEFAULT_LIST,
      id: createId("list"),
      createdAt: now,
      ...existing,
      name: normalized,
      accentId,
      iconId,
      updatedAt: now,
    };
    dispatch(existing ? listUpdated(list) : listCreated(list));
    return { ok: true, id: list.id };
  };

export const removeList =
  (id: string): Command =>
  (dispatch, getState) => {
    const { lists } = getState();
    if (!lists.entities[id])
      return { ok: false, error: "This list no longer exists." };
    if (lists.ids.length === 1)
      return { ok: false, error: "Keep at least one list." };
    dispatch(listDeleted(id));
    return { ok: true, id };
  };

export const openList =
  (id: string): Command =>
  (dispatch, getState) => {
    if (!getState().lists.entities[id])
      return { ok: false, error: "This list no longer exists." };
    dispatch(listOpened(id));
    return { ok: true, id };
  };

export const startShopping =
  (id: string): Command =>
  (dispatch, getState) => {
    const state = getState();
    const list = state.lists.entities[id];
    if (!list) return { ok: false, error: "This list no longer exists." };
    const items = selectItemsByList(state, id);
    if (!items.length)
      return { ok: false, error: "Add an item before shopping." };
    if (!list.activeSessionId && items.every((item) => item.purchased))
      return { ok: false, error: "Review your checked items or reset them before starting." };
    if (!list.activeSessionId) {
      const startedAt = nowIso();
      dispatch(
        listUpdated({
          ...list,
          activeSessionId: createId("trip"),
          sessionStartedAt: startedAt,
          updatedAt: startedAt,
        }),
      );
    }
    return dispatch(openList(id));
  };
