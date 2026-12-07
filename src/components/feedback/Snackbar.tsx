import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { radius, spacing, TOUCH_TARGET } from "../../design/tokens";
import { AppText } from "../ui/AppText";

export const SNACKBAR_MS = 5000;

export interface SnackbarMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface SnackbarProps {
  message: SnackbarMessage | null;
  onDismiss: () => void;
}

export function Snackbar({ message, onDismiss }: SnackbarProps) {
  const { colors } = useTheme();

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onDismiss, SNACKBAR_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.bar, { backgroundColor: colors.text }]}
    >
      <AppText style={[styles.text, { color: colors.background }]}>
        {message.text}
      </AppText>
      {message.actionLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={message.actionLabel}
          onPress={message.onAction}
          style={styles.action}
        >
          <AppText variant="label" style={{ color: colors.primary }}>
            {message.actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: spacing.lg,
    minHeight: TOUCH_TARGET,
    borderRadius: radius.md,
    paddingLeft: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  text: { flex: 1, paddingVertical: spacing.sm },
  action: {
    minHeight: TOUCH_TARGET,
    minWidth: TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
});
