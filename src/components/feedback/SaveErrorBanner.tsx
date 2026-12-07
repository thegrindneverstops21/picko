import { StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { spacing } from "../../design/tokens";
import { usePersistence } from "../../persistence/PersistanceContext";
import { useAppSelector } from "../../store/hook";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";

export function SaveErrorBanner() {
  const error = useAppSelector((state) => state.app.saveError);
  const { retry } = usePersistence();
  const { colors } = useTheme();

  if (!error) return null;

  return (
    <View style={styles.banner}>
      <AppText accessibilityLiveRegion="polite" style={{ color: colors.danger }}>
        Your latest changes could not be saved. Try again before closing the app.
      </AppText>
      <AppButton label="Retry saving" variant="secondary" onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { padding: spacing.lg, gap: spacing.sm },
});
