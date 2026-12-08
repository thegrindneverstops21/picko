import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { spacing } from "../../design/tokens";

export function PickDock({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.dock,
        { backgroundColor: colors.background, borderTopColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    borderTopWidth: 1,
    padding: spacing.sm,
    gap: spacing.sm,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-evenly",
  },
});
