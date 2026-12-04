import type { ReactNode } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { spacing } from "../../design/tokens";
import { useAppSelector } from "../../store/hook";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";

interface HydrationGateProps {
  children: ReactNode;
  onRetry: () => void;
  onReset: () => Promise<void>;
}

export function HydrationGate({
  children,
  onRetry,
  onReset,
}: HydrationGateProps) {
  const { colors } = useTheme();
  const hydration = useAppSelector((state) => state.app.hydration);

  if (hydration.status === "ready") return <>{children}</>;

  const confirmReset = () =>
    Alert.alert(
      "Reset saved data?",
      "Your unreadable data is kept as a backup, and Picko starts with a clean slate.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: () => void onReset() },
      ],
    );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {hydration.status === "loading" ? (
        <ActivityIndicator
          size="large"
          color={colors.text}
          accessibilityLabel="Loading your lists"
        />
      ) : (
        <>
          <AppText variant="heading">Couldn&apos;t load your lists</AppText>
          <AppText secondary style={styles.message}>
            {hydration.message}
          </AppText>
          <View style={styles.actions}>
            <AppButton label="Try again" onPress={onRetry} />
            {hydration.kind === "corrupt" && (
              <AppButton
                label="Reset saved data"
                variant="danger"
                onPress={confirmReset}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  message: { marginTop: spacing.sm, textAlign: "center" },
  actions: { marginTop: spacing.xl, gap: spacing.md, alignSelf: "stretch" },
});
