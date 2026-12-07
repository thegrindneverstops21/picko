/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */

import {
  addItem, changeQuantity, deleteItem, editItem, restoreItem, toggleItem,
} from "../src/features/items/itemsCommands";
import { selectItemsByList, selectProgress } from "../src/features/items/selectors";
import { DEFAULT_LIST_ID } from "../src/features/lists/listsSlice";
import { createAppStore } from "../src/store/store";

const listId = DEFAULT_LIST_ID;
const makeStore = () => createAppStore({
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
}).store;

it.each(["0", "-1", "1.5", "NaN", "Infinity", "1000", "9007199254740992"])(
  "rejects invalid quantity %s",
  (quantity) => {
    const store = makeStore();
    expect(store.dispatch(addItem(listId, { name: "Milk", quantity }))).toMatchObject({
      ok: false, field: "quantity",
    });
    expect(selectItemsByList(store.getState(), listId)).toEqual([]);
  },
);

it("normalizes names, preserves purchased state on edit and restores the original row", () => {
  const store = makeStore();
  const items = () => selectItemsByList(store.getState(), listId);
  expect(store.dispatch(addItem(listId, { name: "  ", quantity: "1" }))).toMatchObject({
    ok: false, field: "name",
  });
  expect(store.dispatch(addItem(listId, { name: "  Brown   bread ", quantity: "1" })))
    .toEqual({ ok: true, name: "Brown bread" });
  const { id } = items()[0];
  store.dispatch(changeQuantity(id, -1));
  store.dispatch(changeQuantity(id, NaN));
  store.dispatch(changeQuantity(id, 0.5));
  expect(items()[0].quantity).toBe(1);
  store.dispatch(toggleItem(id));
  const purchasedAt = items()[0].purchasedAt;
  store.dispatch(editItem(id, { name: "Bread", quantity: "5" }));
  expect(items()[0]).toMatchObject({ name: "Bread", quantity: 5, purchased: true, purchasedAt });
  store.dispatch(addItem(listId, { name: "Milk", quantity: "12" }));
  expect(selectProgress(store.getState(), listId)).toMatchObject({ purchased: 1, total: 2 });
  const original = items()[0];
  expect(store.dispatch(deleteItem(id))).toEqual(original);
  expect(store.dispatch(restoreItem(original))).toMatchObject({ ok: true });
  expect(store.dispatch(restoreItem(original))).toMatchObject({ ok: false });
  expect(items()[0]).toEqual(original);
  store.dispatch(toggleItem(id));
  expect(items()[0]).toMatchObject({ purchased: false, purchasedAt: null });
});
