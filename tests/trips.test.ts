/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */

import { addItem, editItem, toggleItem } from "../src/features/items/itemsCommands";
import { selectItemsByList } from "../src/features/items/selectors";
import { removeList, startShopping } from "../src/features/lists/listCommands";
import { DEFAULT_LIST_ID } from "../src/features/lists/listsSlice";
import { addSuggestions, favouriteToggled, selectSuggestions } from "../src/features/trips/pickAgain";
import { finishTrip, prepareList, reuseTrip } from "../src/features/trips/tripCommands";
import { hydrateStore } from "../src/persistence/hydration";
import { createAppStore } from "../src/store/store";

async function setup() {
  const storage = new Map<string, string>();
  const adapter = {
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: string) => { storage.set(key, value); },
    removeItem: async (key: string) => { storage.delete(key); },
  };
  const app = createAppStore(adapter);
  await hydrateStore(app.store.dispatch, adapter);
  return { ...app, adapter };
}

it("requires confirmation for a partial trip and persists one independent snapshot", async () => {
  const { store, persistence, adapter } = await setup();
  const listId = DEFAULT_LIST_ID;
  store.dispatch(addItem(listId, { name: "Milk", quantity: "2" }));
  store.dispatch(addItem(listId, { name: "Bread", quantity: "1" }));
  const items = () => selectItemsByList(store.getState(), listId);
  const milkId = items()[0].id;
  store.dispatch(startShopping(listId));
  store.dispatch(toggleItem(milkId));
  const session = store.getState().lists.entities[listId].activeSessionId!;
  expect(store.getState().trips).toHaveLength(0);
  expect(store.dispatch(finishTrip(listId, session))).toMatchObject({ ok: false });
  expect(store.dispatch(finishTrip(listId, session, true))).toEqual({ ok: true, id: session });
  expect(store.dispatch(finishTrip(listId, session, true))).toMatchObject({ ok: false });
  expect(store.getState().lists.entities[listId].activeSessionId).toBeNull();
  store.dispatch(editItem(milkId, { name: "Oat milk", quantity: "5" }));
  const clone = store.dispatch(reuseTrip(session));
  if (!clone.ok) throw new Error(clone.error);
  const copy = selectItemsByList(store.getState(), clone.id);
  expect(copy[0]).toMatchObject({ name: "Milk", quantity: 2, purchased: false });
  expect(copy[0].id).not.toBe(milkId);
  store.dispatch(prepareList(listId, true));
  expect(items().map((item) => item.name)).toEqual(["Bread"]);
  store.dispatch(removeList(listId));
  await persistence.flush();

  const reopened = createAppStore(adapter);
  await hydrateStore(reopened.store.dispatch, adapter);
  expect(reopened.store.getState().trips).toEqual([expect.objectContaining({
    id: session,
    items: [
      { name: "Milk", quantity: 2, purchased: true, categoryName: "Dairy & eggs" },
      { name: "Bread", quantity: 1, purchased: false, categoryName: "Bakery" },
    ],
  })]);
});

it("finishes a full trip, guards checked-list restarts, and adds favourites only once per target", async () => {
  const { store } = await setup();
  const listId = DEFAULT_LIST_ID;
  store.dispatch(addItem(listId, { name: "Samp", quantity: "3" }));
  store.dispatch(startShopping(listId));
  const item = selectItemsByList(store.getState(), listId)[0];
  store.dispatch(toggleItem(item.id));
  const session = store.getState().lists.entities[listId].activeSessionId!;
  expect(store.dispatch(finishTrip(listId, session))).toEqual({ ok: true, id: session });
  expect(store.dispatch(startShopping(listId))).toMatchObject({ ok: false });
  expect(selectSuggestions(store.getState())).toEqual([
    expect.objectContaining({ name: "Samp", frequency: 1, quantity: 3, favourite: false }),
  ]);
  store.dispatch(favouriteToggled({ name: "Samp", quantity: 3, categoryName: "Pantry" }));
  expect(selectSuggestions(store.getState())[0].favourite).toBe(true);
  expect(store.dispatch(addSuggestions(listId, ["samp"]))).toEqual({ ok: true, count: 1 });
  expect(store.dispatch(addSuggestions(listId, ["samp"]))).toMatchObject({ ok: false });
  store.dispatch(prepareList(listId));
  expect(selectItemsByList(store.getState(), listId).every((entry) => !entry.purchased)).toBe(true);
});
