import { useRouter } from "expo-router";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "../src/components/ui/AppButton";
import { AppText } from "../src/components/ui/AppText";
import { useTheme } from "../src/design/ThemeProvider";
import { spacing } from "../src/design/tokens";
import { createFromEntries } from "../src/features/trips/tripCommands";
import { useAppDispatch } from "../src/store/hook";

const templates = {
  "Weekly groceries": [
    ["Milk", "Dairy & eggs"],
    ["Eggs", "Dairy & eggs"],
    ["Bread", "Bakery"],
    ["Apples", "Produce"],
  ],
  "Student essentials": [
    ["Maize meal", "Pantry"],
    ["Samp", "Pantry"],
    ["Rooibos", "Drinks"],
  ],
  "Household supplies": [
    ["Dishwashing liquid", "Household"],
    ["Laundry detergent", "Household"],
  ],
  "Personal care": [
    ["Toothpaste", "Personal care"],
    ["Soap", "Personal care"],
  ],
};

export default function TemplatesRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <AppButton
          label="Home"
          variant="secondary"
          onPress={() => router.dismissTo("/")}
        />
        <AppText variant="heading" accessibilityRole="header">
          Templates
        </AppText>
        {Object.entries(templates).map(([name, products]) => (
          <AppButton
            key={name}
            label={name}
            variant="secondary"
            onPress={() => {
              const result = dispatch(
                createFromEntries(
                  name,
                  products.map(([name, categoryName]) => ({
                    name,
                    categoryName,
                    quantity: 1,
                    purchased: false,
                  })),
                ),
              );
              if (result.ok)
                router.replace({
                  pathname: "/lists/[id]/plan",
                  params: { id: result.id },
                });
              else Alert.alert("Could not create list", result.error);
            }}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
});
