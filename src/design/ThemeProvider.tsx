import { createContext, useContext, type ReactNode } from "react";
import { useAppSelector } from "../store/hooks";
import { themes, type Theme } from "./theme";
import { DEFAULT_THEME_ID } from "./themeIds";

const ThemeContext = createContext<Theme>(themes[DEFAULT_THEME_ID]);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themeId = useAppSelector((state) => state.preferences.themeId);
  const theme = themes['sunshine'] ?? themes[DEFAULT_THEME_ID];
  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
