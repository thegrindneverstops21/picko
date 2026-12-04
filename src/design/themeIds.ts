export const THEME_IDS = [
  "sunshine",
  "fresh",
  "tangerine",
  "blueberry",
  "night",
] as const;
export type ThemeId = (typeof THEME_IDS)[number];
export const DEFAULT_THEME_ID: ThemeId = "sunshine";

// Check if a value is a valid ThemeId
export function isThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === "string" &&
    (THEME_IDS as readonly string[]).includes(value)
  );
}
