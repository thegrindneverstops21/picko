import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PickCheckbox } from "../src/components/items/PickCheckbox";
import { AppButton } from "../src/components/ui/AppButton";
import { AppText } from "../src/components/ui/AppText";
import { useTheme } from "../src/design/ThemeProvider";
import { spacing } from "../src/design/tokens";
import { selectItemsByList } from "../src/features/items/selectors";
import { listSelectors } from "../src/features/lists/listsSlice";
import {
  addSuggestions,
  favouriteToggled,
  productKey,
  selectSuggestions,
} from "../src/features/trips/pickAgain";
import { useAppDispatch, useAppSelector } from "../src/store/hook";

export default function PickAgainRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const lists = useAppSelector(listSelectors.selectAll);
  const suggestions = useAppSelector(selectSuggestions);
  const [listId, setListId] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const items = useAppSelector((state) => selectItemsByList(state, listId));
  const existing = new Set(
    items
      .filter((item) => !item.purchased)
      .map((item) => productKey(item.name)),
  );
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
          Pick Again
        </AppText>
        {suggestions.length ? (
          <>
            <AppText variant="label">Choose a target list</AppText>
            {lists.map((list) => (
              <AppButton
                key={list.id}
                label={
                  listId === list.id ? `Selected: ${list.name}` : list.name
                }
                variant={listId === list.id ? "primary" : "secondary"}
                onPress={() => {
                  setListId(list.id);
                  setSelected([]);
                  setFeedback("");
                }}
              />
            ))}
            {suggestions.map(({ name, quantity, categoryName, favourite }) => {
              const key = productKey(name);
              const alreadyAdded = existing.has(key);
              return (
                <View
                  key={key}
                  style={[styles.card, { backgroundColor: colors.surface }]}
                >
                  <AppText variant="title">
                    {name} ? {quantity}
                  </AppText>
                  {alreadyAdded ? (
                    <AppText secondary>Already on this list</AppText>
                  ) : (
                    <PickCheckbox
                      label={`Select ${name}`}
                      checked={selected.includes(key)}
                      onToggle={() =>
                        setSelected((current) =>
                          current.includes(key)
                            ? current.filter((item) => item !== key)
                            : [...current, key],
                        )
                      }
                    />
                  )}
                  <AppButton
                    label={
                      favourite ? `Unfavourite ${name}` : `Favourite ${name}`
                    }
                    variant="secondary"
                    onPress={() =>
                      dispatch(
                        favouriteToggled({ name, quantity, categoryName }),
                      )
                    }
                  />
                </View>
              );
            })}
            <AppButton
              label="Add selected items"
              disabled={!listId || selected.length === 0}
              onPress={() => {
                const result = dispatch(addSuggestions(listId, selected));
                setFeedback(
                  result.ok ? `Added ${result.count} items.` : result.error,
                );
                if (result.ok) setSelected([]);
              }}
            />
            <AppText accessibilityLiveRegion="polite">{feedback}</AppText>
          </>
        ) : (
          <AppText secondary>
            Finish a trip with picked items to see them here.
          </AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { padding: spacing.md, gap: spacing.sm },
});
