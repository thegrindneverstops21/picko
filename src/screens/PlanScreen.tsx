import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, SectionList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../components/feedback/EmptyState";
import { SaveErrorBanner } from "../components/feedback/SaveErrorBanner";
import {
  Snackbar,
  type SnackbarMessage,
} from "../components/feedback/Snackbar";
import { AppInput } from "../components/ui/AppInput";
import { PickDock } from "../components/ui/PickDock";
import { PickBasket } from "../components/items/PickBasket";
import { ItemSheet } from "../components/items/ItemSheet";
import { ProgressHeader } from "../components/items/ProgressHeader";
import { ShoppingItemRow } from "../components/items/ShoppingItemRow";
import { categorySelectors } from "../features/categories/categoriesSlice";
import { AppText } from "../components/ui/AppText";
import { finishTrip, prepareList } from "../features/trips/tripCommands";
import { openList, startShopping } from "../features/lists/listCommands";
import { AppButton } from "../components/ui/AppButton";
import { useTheme } from "../design/ThemeProvider";
import { spacing } from "../design/tokens";
import {
  addItem,
  changeQuantity,
  deleteItem,
  editItem,
  restoreItem,
  toggleItem,
  undoToggle,
  type ItemInput,
} from "../features/items/itemsCommands";
import type { ShoppingItem } from "../features/items/itemsSlice";
import { selectItemsByList, selectProgress } from "../features/items/selectors";
import { DEFAULT_LIST_ID } from "../features/lists/listsSlice";
import { useAppDispatch, useAppSelector } from "../store/hook";

export default function PlanScreen({
  listId = DEFAULT_LIST_ID,
  mode = "plan",
  onHome,
  onModeChange,
  onTripFinished,
}: {
  listId?: string;
  mode?: "plan" | "shop";
  onTripFinished?: (id: string) => void;
  onHome?: () => void;
  onModeChange?: (mode: "plan" | "shop") => void;
}) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const list = useAppSelector((state) => state.lists.entities[listId]);
  const items = useAppSelector((state) => selectItemsByList(state, listId));
  const categories = useAppSelector(categorySelectors.selectAll);
  const progress = useAppSelector((state) => selectProgress(state, listId));
  useEffect(() => {
    dispatch(openList(listId));
  }, [dispatch, listId]);

  const [showFilters, setShowFilters] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [status, setStatus] = useState<"all" | "remaining" | "picked">("all");
  const [sort, setSort] = useState<
    "default" | "name" | "category" | "quantity"
  >("default");
  const [editor, setEditor] = useState<ShoppingItem | "new" | null>(null);
  const [message, setMessage] = useState<SnackbarMessage | null>(null);
  const messageId = useRef(0);
  const pendingDeletes = useRef<ShoppingItem[]>([]);

  const notify = (text: string, onAction?: () => void) => {
    setMessage({
      id: ++messageId.current,
      text,
      actionLabel: onAction ? "Undo" : undefined,
      onAction,
    });
  };

  const dismiss = useCallback(() => {
    pendingDeletes.current = [];
    setMessage(null);
  }, []);

  const remove = (item: ShoppingItem) => {
    const deleted = dispatch(deleteItem(item.id));
    if (!deleted) return;
    const batch = [...pendingDeletes.current, deleted];
    pendingDeletes.current = batch;

    notify(
      batch.length === 1
        ? `Deleted ${deleted.name}`
        : `Deleted ${batch.length} items`,
      () => {
        if (pendingDeletes.current !== batch) return;
        pendingDeletes.current = [];
        const restored = batch.filter(
          (entry) => dispatch(restoreItem(entry)).ok,
        );
        if (restored.length !== batch.length) {
          notify(`Restored ${restored.length} of ${batch.length} items`);
          return;
        }
        notify(
          batch.length === 1
            ? `Restored ${deleted.name}`
            : `Restored ${batch.length} items`,
        );
      },
    );
  };

  const editing = editor && editor !== "new" ? editor : null;
  const save = (input: ItemInput) => {
    const result = dispatch(
      editing ? editItem(editing.id, input) : addItem(listId, input),
    );
    if (result.ok && pendingDeletes.current.length === 0) {
      notify(
        result.merged
          ? `Combined with ${result.name}`
          : editing
            ? `Updated ${result.name}`
            : `Added ${result.name}`,
      );
    }
    return result;
  };

  const visibleItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!categoryFilter || item.categoryId === categoryFilter) &&
      (status === "all" || item.purchased === (status === "picked")),
  );
  if (sort === "name")
    visibleItems.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "quantity") visibleItems.sort((a, b) => b.quantity - a.quantity);
  const visibleCategories =
    sort === "category"
      ? [...categories].sort((a, b) => a.name.localeCompare(b.name))
      : categories;
  const purchased =
    mode === "shop" ? visibleItems.filter((item) => item.purchased) : [];
  const groups = visibleCategories
    .map((category) => ({
      key: category.id,
      title: category.name,
      data: visibleItems.filter(
        (item) =>
          item.categoryId === category.id &&
          (mode === "plan" || !item.purchased),
      ),
    }))
    .filter((group) => group.data.length);
  if (purchased.length)
    groups.push({ key: "purchased", title: "Picked", data: purchased });

  const finish = () => {
    const sessionId = list?.activeSessionId;
    if (!sessionId) return;
    const saveTrip = (partial: boolean) => {
      const result = dispatch(finishTrip(listId, sessionId, partial));
      if (result.ok) onTripFinished?.(result.id);
      else notify(result.error);
    };
    if (progress.purchased === progress.total) {
      saveTrip(false);
      return;
    }
    Alert.alert(
      "Finish a partial trip?",
      `${progress.purchased} of ${progress.total} items picked.`,
      [
        { text: "Keep shopping", style: "cancel" },
        { text: "Save partial trip", onPress: () => saveTrip(true) },
      ],
    );
  };

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <SaveErrorBanner />
      {onHome && (
        <AppButton label="Home" variant="secondary" onPress={onHome} />
      )}
      {list ? (
        <>
          {mode === "shop" && onModeChange ? (
            <>
              <AppText variant="title" accessibilityRole="header">
                Shop: {list.name}
              </AppText>
              <PickBasket
                picked={progress.purchased}
                total={progress.total}
                compact
              />
            </>
          ) : (
            <ProgressHeader title={list.name} {...progress} />
          )}
          <SectionList
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              showFilters ? (
                <View style={styles.filters}>
                  <AppInput
                    label="Search items"
                    value={query}
                    onChangeText={setQuery}
                  />
                  <AppButton
                    label={`Category: ${categories.find((category) => category.id === categoryFilter)?.name ?? "All"}`}
                    variant="secondary"
                    onPress={() => {
                      const index = categories.findIndex(
                        (category) => category.id === categoryFilter,
                      );
                      setCategoryFilter(categories[index + 1]?.id ?? "");
                    }}
                  />
                  <AppButton
                    label={`Status: ${status}`}
                    variant="secondary"
                    onPress={() =>
                      setStatus(
                        status === "all"
                          ? "remaining"
                          : status === "remaining"
                            ? "picked"
                            : "all",
                      )
                    }
                  />
                  <AppButton
                    label={`Sort: ${sort}`}
                    variant="secondary"
                    onPress={() =>
                      setSort(
                        sort === "default"
                          ? "name"
                          : sort === "name"
                            ? "category"
                            : sort === "category"
                              ? "quantity"
                              : "default",
                      )
                    }
                  />
                  <AppButton
                    label="Clear filters"
                    variant="secondary"
                    onPress={() => {
                      setQuery("");
                      setCategoryFilter("");
                      setStatus("all");
                      setSort("default");
                    }}
                  />
                </View>
              ) : undefined
            }
            sections={groups}
            renderSectionHeader={({ section }) => (
              <AppText variant="label" accessibilityRole="header">
                {section.title}
              </AppText>
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.items}
            ListEmptyComponent={
              items.length ? (
                <EmptyState
                  title="No matching items"
                  message="Try clearing your search or filters."
                />
              ) : (
                <EmptyState
                  title="Your list is empty"
                  message="Add an item to get started."
                />
              )
            }
            renderItem={({ item }) => (
              <ShoppingItemRow
                item={item}
                swipe={Boolean(onModeChange)}
                onToggle={(id) => {
                  const toggled = dispatch(toggleItem(id));
                  if (!toggled || pendingDeletes.current.length) return;
                  notify(
                    toggled.purchased
                      ? `Picked ${toggled.name}`
                      : `Unpicked ${toggled.name}`,
                    () => {
                      const undone = dispatch(undoToggle(toggled));
                      notify(
                        undone
                          ? `Restored ${toggled.name}`
                          : "This item has changed.",
                      );
                    },
                  );
                }}
                onQuantity={(id, delta) => dispatch(changeQuantity(id, delta))}
                onEdit={setEditor}
                onDelete={remove}
              />
            )}
          />
          <Snackbar message={message} onDismiss={dismiss} />
          <PickDock>
            {onModeChange && (
              <AppButton
                label={showFilters ? "Hide filters" : "Search and filters"}
                variant="secondary"
                onPress={() => setShowFilters(!showFilters)}
              />
            )}
            {onModeChange && (
              <AppButton
                variant="secondary"
                label={
                  mode === "shop"
                    ? "Back to plan"
                    : list.activeSessionId
                      ? "Resume shopping"
                      : "Start shopping"
                }
                disabled={mode === "plan" && items.length === 0}
                onPress={() => {
                  if (mode === "shop") {
                    onModeChange("plan");
                    return;
                  }
                  if (
                    !list.activeSessionId &&
                    progress.total > 0 &&
                    progress.purchased === progress.total
                  ) {
                    Alert.alert(
                      "Everything is picked",
                      "Reset the checkboxes to start a fresh trip.",
                      [
                        { text: "Review list", style: "cancel" },
                        {
                          text: "Reset and start",
                          onPress: () => {
                            const reset = dispatch(prepareList(listId));
                            if (!reset.ok) {
                              notify(reset.error);
                              return;
                            }
                            const started = dispatch(startShopping(listId));
                            if (started.ok) onModeChange("shop");
                            else notify(started.error);
                          },
                        },
                      ],
                    );
                    return;
                  }
                  const result = dispatch(startShopping(listId));
                  if (result.ok) onModeChange("shop");
                  else notify(result.error);
                }}
              />
            )}
            {mode === "shop" && onTripFinished && (
              <AppButton
                label="Finish shopping"
                disabled={!list.activeSessionId || items.length === 0}
                onPress={finish}
              />
            )}
            <AppButton label="Add item" onPress={() => setEditor("new")} />
          </PickDock>
          <ItemSheet
            visible={editor !== null}
            title={editing ? "Edit item" : "Add item"}
            submitLabel={editing ? "Save changes" : "Add to list"}
            initialName={editing?.name ?? ""}
            initialQuantity={String(editing?.quantity ?? 1)}
            showCategories
            initialCategoryId={editing?.categoryId}
            onSubmit={save}
            onClose={() => setEditor(null)}
          />
        </>
      ) : (
        <EmptyState
          title="List unavailable"
          message="This list no longer exists."
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  items: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  filters: { gap: spacing.sm, paddingVertical: spacing.md },
});
