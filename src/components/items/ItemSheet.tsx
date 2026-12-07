import { type ComponentRef, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { BORDER_WIDTH, radius, spacing } from "../../design/tokens";
import type {
  CommandResult,
  ItemInput,
} from "../../features/items/itemsCommands";
import { AppButton } from "../ui/AppButton";
import { AppInput } from "../ui/AppInput";
import { AppText } from "../ui/AppText";

interface ItemSheetProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  initialName: string;
  initialQuantity: string;
  onSubmit: (input: ItemInput) => CommandResult;
  onClose: () => void;
}

interface FieldError {
  field?: "name" | "quantity";
  message: string;
}

export function ItemSheet(props: ItemSheetProps) {
  if (!props.visible) return null;
  return <ItemSheetForm {...props} />;
}

function ItemSheetForm({
  visible,
  title,
  submitLabel,
  initialName,
  initialQuantity,
  onSubmit,
  onClose,
}: ItemSheetProps) {
  const { colors } = useTheme();
  const quantityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [name, setName] = useState(initialName);
  const [quantity, setQuantity] = useState(initialQuantity);
  const [error, setError] = useState<FieldError | null>(null);

  const submit = () => {
    const result = onSubmit({ name, quantity });
    if (result.ok) {
      onClose();
      return;
    }
    setError({ field: result.field, message: result.error });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.root}>
        <Pressable
          accessibilityLabel="Close"
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.background, borderColor: colors.text },
          ]}
        >
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          <AppInput
            label="Item name"
            value={name}
            onChangeText={setName}
            error={error?.field === "name" ? error.message : null}
            autoFocus
            returnKeyType="next"
            onSubmitEditing={() => quantityRef.current?.focus()}
          />
          <AppInput
            label="Quantity"
            value={quantity}
            onChangeText={setQuantity}
            error={error?.field === "quantity" ? error.message : null}
            inputRef={quantityRef}
            keyboardType="number-pad"
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          {error && !error.field ? (
            <AppText variant="label" style={{ color: colors.danger }}>
              {error.message}
            </AppText>
          ) : null}
          <View style={styles.actions}>
            <View style={styles.action}>
              <AppButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={styles.action}>
              <AppButton label={submitLabel} onPress={submit} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: StyleSheet.absoluteFill,
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: BORDER_WIDTH,
    borderBottomWidth: 0,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  actions: { flexDirection: "row", gap: spacing.md },
  action: { flex: 1 },
});
