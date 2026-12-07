import { useCallback, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../components/feedback/EmptyState";
import { SaveErrorBanner } from "../components/feedback/SaveErrorBanner";
import { Snackbar, type SnackbarMessage } from "../components/feedback/Snackbar";
import { ItemSheet } from "../components/items/ItemSheet";
import { ProgressHeader } from "../components/items/ProgressHeader";
import { ShoppingItemRow } from "../components/items/ShoppingItemRow";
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
  type ItemInput,
} from "../features/items/itemsCommands";
import type { ShoppingItem } from "../features/items/itemsSlice";
import { selectItemsByList, selectProgress } from "../features/items/selectors";
import { DEFAULT_LIST_ID } from "../features/lists/listsSlice";
import { useAppDispatch, useAppSelector } from "../store/hook";

export default function PlanScreen({ listId = DEFAULT_LIST_ID }: { listId?: string }) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const list = useAppSelector((state) => state.lists.entities[listId]);
  const items = useAppSelector((state) => selectItemsByList(state, listId));
  const progress = useAppSelector((state) => selectProgress(state, listId));
  const [editor, setEditor] = useState<ShoppingItem | "new" | null>(null);
  const [message, setMessage] = useState<SnackbarMessage | null>(null);
  const messageId = useRef(0);
  const pendingDeletes = useRef<ShoppingItem[]>([]);

  const notify = (text: string, onAction?: () => void) => {
    setMessage({ id: ++messageId.current, text, actionLabel: onAction ? "Undo" : undefined, onAction });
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

    notify(batch.length === 1 ? `Deleted ${deleted.name}` : `Deleted ${batch.length} items`, () => {
      if (pendingDeletes.current !== batch) return;
      pendingDeletes.current = [];
      const restored = batch.filter((entry) => dispatch(restoreItem(entry)).ok);
      if (restored.length !== batch.length) {
        notify(`Restored ${restored.length} of ${batch.length} items`);
        return;
      }
      notify(batch.length === 1 ? `Restored ${deleted.name}` : `Restored ${batch.length} items`);
    });
  };

  const editing = editor && editor !== "new" ? editor : null;
  const save = (input: ItemInput) => {
    const result = dispatch(editing ? editItem(editing.id, input) : addItem(listId, input));
    if (result.ok && pendingDeletes.current.length === 0) {
      notify(editing ? `Updated ${result.name}` : `Added ${result.name}`);
    }
    return result;
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <SaveErrorBanner />
      {list ? (
        <>
          <ProgressHeader title={list.name} {...progress} />
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.items}
            ListEmptyComponent={<EmptyState title="Your list is empty" message="Add an item to get started." />}
            renderItem={({ item }) => (
              <ShoppingItemRow
                item={item}
                onToggle={(id) => dispatch(toggleItem(id))}
                onQuantity={(id, delta) => dispatch(changeQuantity(id, delta))}
                onEdit={setEditor}
                onDelete={remove}
              />
            )}
          />
          <Snackbar message={message} onDismiss={dismiss} />
          <View style={styles.footer}>
            <AppButton label="Add item" onPress={() => setEditor("new")} />
          </View>
          <ItemSheet
            visible={editor !== null}
            title={editing ? "Edit item" : "Add item"}
            submitLabel={editing ? "Save changes" : "Add to list"}
            initialName={editing?.name ?? ""}
            initialQuantity={String(editing?.quantity ?? 1)}
            onSubmit={save}
            onClose={() => setEditor(null)}
          />
        </>
      ) : (
        <EmptyState title="List unavailable" message="This list no longer exists." />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  items: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  footer: { padding: spacing.lg },
});
