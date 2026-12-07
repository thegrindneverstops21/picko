import { StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { BORDER_WIDTH, radius, spacing } from "../../design/tokens";
import { AppText } from "../ui/AppText";

interface ProgressHeaderProps {
  title: string;
  purchased: number;
  total: number;
  percent: number;
}

export function ProgressHeader({
  title,
  purchased,
  total,
  percent,
}: ProgressHeaderProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${title}: ${purchased} of ${total} items picked`}
      accessibilityValue={{ min: 0, max: Math.max(total, 1), now: purchased }}
      style={styles.container}
    >
      <AppText variant="heading">{title}</AppText>
      <AppText secondary numeric>
        {purchased} of {total} picked
      </AppText>
      <View
        style={[
          styles.track,
          { borderColor: colors.text, backgroundColor: colors.surface },
        ]}
      >
        <View
          style={[
            styles.fill,
            { width: `${percent}%`, backgroundColor: colors.primary },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.xs },
  track: {
    height: 16,
    marginTop: spacing.sm,
    borderWidth: BORDER_WIDTH,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  fill: { height: "100%" },
});
