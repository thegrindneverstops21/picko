import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { hydrated } from "../../persistence/actions";

export type HydrationFailureKind = "read-error" | "corrupt" | "newer-version";

export type HydrationState =
  | { status: "loading" }
  | { status: "ready" }
  | { status: "failed"; kind: HydrationFailureKind; message: string };

export interface AppState {
  hydration: HydrationState;
  saveError: string | null;
}

const initialState: AppState = {
  hydration: { status: "loading" },
  saveError: null,
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    hydrationStarted(state) {
      state.hydration = { status: "loading" };
    },
    hydrationFailed(
      state,
      action: PayloadAction<{ kind: HydrationFailureKind; message: string }>,
    ) {
      state.hydration = { status: "failed", ...action.payload };
    },
    saveFailed(state, action: PayloadAction<string>) {
      state.saveError = action.payload;
    },
    saveSucceeded(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrated, (state) => {
      state.hydration = { status: "ready" };
    });
  },
});

export const { hydrationStarted, hydrationFailed, saveFailed, saveSucceeded } =
  appSlice.actions;
export default appSlice.reducer;
