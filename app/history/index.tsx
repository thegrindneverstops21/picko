import { useRouter } from "expo-router";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "../../src/components/ui/AppButton";
import { AppText } from "../../src/components/ui/AppText";
import { useTheme } from "../../src/design/ThemeProvider";
import { spacing } from "../../src/design/tokens";
import { useAppSelector } from "../../src/store/hook";

export default function HistoryRoute() {
  const router = useRouter();
  const { colors } = useTheme();
  const trips = useAppSelector((state) => state.trips);
  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <AppButton
        label="Home"
        variant="secondary"
        onPress={() => router.dismissTo("/")}
      />
      <AppText variant="heading" accessibilityRole="header">
        Trip history
      </AppText>
      <FlatList
        data={trips}
        keyExtractor={(trip) => trip.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <AppText secondary>Finished shopping trips will appear here.</AppText>
        }
        renderItem={({ item }) => {
          const picked = item.items.filter((entry) => entry.purchased).length;
          const date = new Date(item.completedAt).toLocaleDateString();
          return (
            <AppButton
              variant="secondary"
              label={`${item.listName} ? ${picked === item.items.length ? "Complete" : "Partial"} ? ${picked}/${item.items.length} ? ${date}`}
              onPress={() =>
                router.push({
                  pathname: "/history/[id]",
                  params: { id: item.id },
                })
              }
            />
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.md },
  content: { gap: spacing.sm },
});
