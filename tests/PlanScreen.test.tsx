/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */

import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { ThemeProvider } from "../src/design/ThemeProvider";
import { hydrateStore } from "../src/persistence/hydration";
import PlanScreen from "../src/screens/PlanScreen";
import { createAppStore } from "../src/store/store";

jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => ({
  __esModule: true,
  default: ({ children }: { children: import("react").ReactNode }) => children,
}));

it("adds, edits, checks, deletes and restores a row through the real store", async () => {
  const values = new Map<string, string>();
  const adapter = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => { values.set(key, value); },
    removeItem: async (key: string) => { values.delete(key); },
  };
  const { store, persistence } = createAppStore(adapter);
  await hydrateStore(store.dispatch, adapter);

  const onModeChange = jest.fn();
  const onTripFinished = jest.fn();
  const view = (mode: "plan" | "shop") => (
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 800 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}>
        <ThemeProvider><PlanScreen mode={mode} onModeChange={onModeChange} onTripFinished={onTripFinished} /></ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
  const { rerender } = await render(view("plan"));
  const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));
  await press("Add item");
  await press("Add to list");
  expect(screen.getByText("Enter an item name.")).toBeVisible();
  await fireEvent.changeText(screen.getByLabelText("Item name"), "Milk");
  await press("Add to list");
  await press("Increase quantity of Milk");
  await press("Edit Milk");
  await fireEvent.changeText(screen.getByLabelText("Item name"), "Oat milk");
  await press("Save changes");
  await press("Search and filters");
  await fireEvent.changeText(screen.getByLabelText("Search items"), "unmatched");
  expect(screen.queryByRole("checkbox")).toBeNull();
  expect(screen.getByRole("progressbar")).toHaveAccessibleName(/0 of 1/);
  await press("Clear filters");
  await press("Hide filters");
  await press("Start shopping");
  expect(onModeChange).toHaveBeenCalledWith("shop");
  const checkbox = () => screen.getByRole("checkbox", { name: "Oat milk, quantity 2" });
  await fireEvent.press(checkbox());
  expect(checkbox()).toBeChecked();
  await press("Delete Oat milk");
  expect(screen.queryByRole("checkbox")).toBeNull();
  await press("Undo");
  expect(checkbox()).toBeChecked();

  await rerender(view("shop"));
  expect(screen.getByRole("header", { name: "Picked" })).toBeVisible();
  expect(checkbox()).toBeChecked();
  await fireEvent.press(checkbox());
  expect(checkbox()).not.toBeChecked();
  await press("Undo");
  expect(checkbox()).toBeChecked();

  await press("Finish shopping");
  expect(onTripFinished).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Finish shopping" })).toBeDisabled();
  expect(store.getState().trips).toHaveLength(1);

  await persistence.flush();
  const reopened = createAppStore(adapter);
  await hydrateStore(reopened.store.dispatch, adapter);
  expect(Object.values(reopened.store.getState().items.entities)).toEqual([
    expect.objectContaining({ name: "Oat milk", quantity: 2, purchased: true }),
  ]);
}, 20000);
