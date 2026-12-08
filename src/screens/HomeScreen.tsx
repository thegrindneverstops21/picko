import { useRouter } from "expo-router";
import { House, ShoppingBag, ShoppingBasket } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SaveErrorBanner } from "../components/feedback/SaveErrorBanner";
import { ProgressHeader } from "../components/items/ProgressHeader";
import { AppButton } from "../components/ui/AppButton";
import { AppInput } from "../components/ui/AppInput";
import { AppText } from "../components/ui/AppText";
import { useTheme } from "../design/ThemeProvider";
import { radius, spacing } from "../design/tokens";
import { selectProgress } from "../features/items/selectors";
import {
  LIST_ACCENTS,
  LIST_ICONS,
  openList,
  removeList,
  saveList,
} from "../features/lists/listCommands";
import { listSelectors, type ShoppingList } from "../features/lists/listsSlice";
import { useAppDispatch, useAppSelector } from "../store/hook";

const icons = {
  "shopping-basket": ShoppingBasket,
  "shopping-bag": ShoppingBag,
  house: House,
};

function ListCard({
  list,
  onEdit,
}: {
  list: ShoppingList;
  onEdit: () => void;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { colors } = useTheme();
  const progress = useAppSelector((state) => selectProgress(state, list.id));
  const Icon = icons[list.iconId as keyof typeof icons] ?? ShoppingBasket;
  const open = (mode: "plan" | "shop") => {
    if (!dispatch(openList(list.id)).ok) return;
    router.push({
      pathname: mode === "shop" ? "/lists/[id]/shop" : "/lists/[id]/plan",
      params: { id: list.id },
    });
  };
  const tint =
    list.accentId === "fresh"
      ? colors.support
      : list.accentId === "tangerine"
        ? colors.accent
        : colors.primary;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: tint },
      ]}
    >
      <Icon color={colors.text} size={24} />
      <ProgressHeader title={list.name} {...progress} />
      <AppButton label={`Plan ${list.name}`} onPress={() => open("plan")} />
      {list.activeSessionId && (
        <AppButton label={`Resume ${list.name}`} onPress={() => open("shop")} />
      )}
      <AppButton
        label={`Manage ${list.name}`}
        variant="secondary"
        onPress={onEdit}
      />
    </View>
  );
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const lists = useAppSelector(listSelectors.selectAll);
  const activeId = useAppSelector((state) => state.lists.activeListId);
  const active = lists.find((list) => list.id === activeId);
  const [draft, setDraft] = useState<{
    id?: string;
    name: string;
    accent: string;
    icon: string;
  }>();
  const [error, setError] = useState<string>();
  const edit = (list?: ShoppingList) => {
    setError(undefined);
    setDraft({
      id: list?.id,
      name: list?.name ?? "",
      accent: list?.accentId ?? LIST_ACCENTS[0],
      icon: list?.iconId ?? LIST_ICONS[0],
    });
  };

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <SaveErrorBanner />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <AppText variant="display" accessibilityRole="header">
          Picko
        </AppText>
        {draft ? (
          <View style={styles.form}>
            <AppText variant="title">
              {draft.id ? "Edit list" : "Create list"}
            </AppText>
            <AppInput
              label="List name"
              value={draft.name}
              onChangeText={(name) => setDraft({ ...draft, name })}
              error={error}
            />
            <AppText variant="label">Accent</AppText>
            {LIST_ACCENTS.map((accent) => (
              <AppButton
                key={accent}
                label={accent}
                variant={draft.accent === accent ? "primary" : "secondary"}
                onPress={() => setDraft({ ...draft, accent })}
              />
            ))}
            <AppText variant="label">Icon</AppText>
            {LIST_ICONS.map((icon) => (
              <AppButton
                key={icon}
                label={icon.replaceAll("-", " ")}
                variant={draft.icon === icon ? "primary" : "secondary"}
                onPress={() => setDraft({ ...draft, icon })}
              />
            ))}
            <AppButton
              label="Save list"
              onPress={() => {
                const result = dispatch(
                  saveList(draft.name, draft.accent, draft.icon, draft.id),
                );
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                setDraft(undefined);
              }}
            />
            <AppButton
              label="Cancel"
              variant="secondary"
              onPress={() => setDraft(undefined)}
            />
            {draft.id && lists.length > 1 && (
              <AppButton
                label="Delete list"
                variant="danger"
                onPress={() => {
                  const id = draft.id;
                  if (!id) return;
                  Alert.alert(
                    "Delete this list?",
                    "All items in this list will be removed.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => {
                          const result = dispatch(removeList(id));
                          if (!result.ok) {
                            setError(result.error);
                            return;
                          }
                          setDraft(undefined);
                        },
                      },
                    ],
                  );
                }}
              />
            )}
          </View>
        ) : (
          <>
            <AppButton label="Create list" onPress={() => edit()} />
            <AppButton
              label="Manage categories"
              variant="secondary"
              onPress={() => router.push("/categories")}
            />
            {active && <ListCard list={active} onEdit={() => edit(active)} />}
            {lists
              .filter((list) => list.id !== activeId)
              .map((list) => (
                <ListCard key={list.id} list={list} onEdit={() => edit(list)} />
              ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  form: { gap: spacing.sm },
  card: {
    borderWidth: 2,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
