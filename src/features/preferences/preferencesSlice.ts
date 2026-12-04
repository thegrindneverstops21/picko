import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_THEME_ID, type ThemeId } from "../../design/themeIds";

export type ReduceMotion = boolean | "system";

export interface Preferences {
  themeId: ThemeId;
  hapticsEnabled: boolean;
  reduceMotion: ReduceMotion;
  keepScreenAwake: boolean;
}

export const initialPreferences: Preferences = {
  themeId: DEFAULT_THEME_ID,
  hapticsEnabled: true,
  reduceMotion: "system",
  keepScreenAwake: false,
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState: initialPreferences,
  reducers: {
    themeChanged(state, action: PayloadAction<ThemeId>) {
      state.themeId = action.payload;
    },
    hapticsSet(state, action: PayloadAction<boolean>) {
      state.hapticsEnabled = action.payload;
    },
    reduceMotionSet(state, action: PayloadAction<ReduceMotion>) {
      state.reduceMotion = action.payload;
    },
    keepScreenAwakeSet(state, action: PayloadAction<boolean>) {
      state.keepScreenAwake = action.payload;
    },
  },
});

export const { themeChanged, hapticsSet, reduceMotionSet, keepScreenAwakeSet } =
  preferencesSlice.actions;
export default preferencesSlice.reducer;
