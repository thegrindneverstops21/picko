import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "../src/components/ui/AppButton";
import { AppText } from "../src/components/ui/AppText";
import { useTheme } from "../src/design/ThemeProvider";
import { THEME_IDS } from "../src/design/themeIds";
import { spacing } from "../src/design/tokens";
import { themeChanged } from "../src/features/preferences/preferencesSlice";
import { useAppDispatch, useAppSelector } from "../src/store/hook";

export default function ScaffoldScreen() {
  const { colors, name } = useTheme();
  const dispatch = useAppDispatch();
  const themeId = useAppSelector((state) => state.preferences.themeId);
  const categoryCount = useAppSelector((state) => state.categories.ids.length);

  const cycleTheme = () => {
    const next = THEME_IDS[(THEME_IDS.indexOf(themeId) + 1) % THEME_IDS.length];
    dispatch(themeChanged(next));
  };

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <View style={styles.body}>
        <AppText variant="display">Picko</AppText>
        <AppText secondary>Pick it. Tick it.</AppText>
        <AppText style={styles.info} numeric>
          Theme: {name} · {categoryCount} categories loaded
        </AppText>
        <AppButton label="Switch theme" onPress={cycleTheme} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: "center",
    gap: spacing.md,
  },
  info: { marginVertical: spacing.lg },
});
