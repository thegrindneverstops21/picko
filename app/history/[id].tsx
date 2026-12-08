import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SaveErrorBanner } from "../../src/components/feedback/SaveErrorBanner";
import { PickBasket } from "../../src/components/items/PickBasket";
import { AppButton } from "../../src/components/ui/AppButton";
import { AppText } from "../../src/components/ui/AppText";
import { useTheme } from "../../src/design/ThemeProvider";
import { spacing } from "../../src/design/tokens";
import { prepareList, reuseTrip } from "../../src/features/trips/tripCommands";
import { useAppDispatch, useAppSelector } from "../../src/store/hook";

export default function TripRoute() {
  const router = useRouter();
  const { id, completed } = useLocalSearchParams<{ id: string; completed?: string }>();
  const dispatch = useAppDispatch();
  const trip = useAppSelector((state) => state.trips.find((entry) => entry.id === id));
  const source = useAppSelector((state) => trip ? state.lists.entities[trip.sourceListId] : undefined);
  const { colors } = useTheme();
  const open = (listId: string) => router.replace({ pathname: "/lists/[id]/plan", params: { id: listId } });
  const prepare = (carry: boolean) => {
    if (!source) return;
    const apply = () => {
      const result = dispatch(prepareList(source.id, carry));
      if (result.ok) open(result.id);
      else Alert.alert("List unavailable", result.error);
    };
    if (!carry) { apply(); return; }
    Alert.alert("Carry forward remaining items?", "Picked entries will be removed from the live list.", [
      { text: "Cancel", style: "cancel" }, { text: "Carry forward", onPress: apply },
    ]);
  };

  const picked = trip?.items.filter((entry) => entry.purchased).length ?? 0;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <SaveErrorBanner />
      <ScrollView contentContainerStyle={styles.content}>
        {!trip ? <AppText variant="title">Trip unavailable</AppText> : <>
          <AppText variant="heading" accessibilityRole="header">
            {picked === trip.items.length ? "Shopping complete" : "Partial trip saved"}
          </AppText>
          <AppText variant="title">{trip.listName}</AppText>
          <PickBasket picked={picked} total={trip.items.length} />
          <AppButton label={completed === "1" ? "Fresh copy" : "Use this list again"} onPress={() => {
            const result = dispatch(reuseTrip(trip.id));
            if (result.ok) open(result.id);
            else Alert.alert("Trip unavailable", result.error);
          }} />
          {completed === "1" && source && !source.activeSessionId && source.updatedAt === trip.completedAt &&
            <>
              <AppButton label="Keep list as is" variant="secondary" onPress={() => open(source.id)} />
              <AppButton label="Reset checkboxes" variant="secondary" onPress={() => prepare(false)} />
              <AppButton label="Carry forward remaining" variant="secondary" onPress={() => prepare(true)} />
            </>
          }
          {trip.items.map((entry, index) => (
            <AppText key={index}>{entry.name} ? {entry.quantity} ? {entry.categoryName} ? {entry.purchased ? "Picked" : "Remaining"}</AppText>
          ))}
        </>}
        <AppButton label="History" variant="secondary" onPress={() => router.dismissTo("/history")} />
        <AppButton label="Home" variant="secondary" onPress={() => router.dismissTo("/")} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
});
