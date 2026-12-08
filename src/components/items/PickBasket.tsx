import { ShoppingBasket } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { radius, spacing } from "../../design/tokens";
import { AppText } from "../ui/AppText";

export function PickBasket({
  picked,
  total,
  compact = false,
}: {
  picked: number;
  total: number;
  compact?: boolean;
}) {
  const { colors } = useTheme();
  const filled = total ? Math.round((8 * picked) / total) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${picked} of ${total} items picked`}
      accessibilityValue={{ min: 0, max: Math.max(total, 1), now: picked }}
      style={[
        styles.panel,
        compact && styles.compact,
        { backgroundColor: colors.surfaceMuted },
      ]}
    >
      <View importantForAccessibility="no-hide-descendants">
        <ShoppingBasket color={colors.text} size={compact ? 30 : 52} />
      </View>
      <View
        style={styles.slots}
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <View
            key={index}
            style={[
              styles.slot,
              {
                borderColor: colors.border,
                backgroundColor:
                  index < filled ? colors.support : colors.surface,
              },
            ]}
          />
        ))}
      </View>
      <AppText variant="label">
        {picked} of {total} picked
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    alignItems: "center",
    gap: spacing.sm,
  },
  compact: {
    padding: spacing.sm,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  slots: { flexDirection: "row", gap: spacing.xs },
  slot: { width: 14, height: 14, borderRadius: radius.sm, borderWidth: 1 },
});
