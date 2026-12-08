import { Pencil, Trash2 } from "lucide-react-native";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { BORDER_WIDTH, radius, spacing } from "../../design/tokens";
import type { ShoppingItem } from "../../features/items/itemsSlice";
import { AppText } from "../ui/AppText";
import { IconButton } from "../ui/IconButton";
import { PickCheckbox } from "./PickCheckbox";
import { QuantityStepper } from "./QuantityStepper";

interface ShoppingItemRowProps {
  item: ShoppingItem;
  swipe?: boolean;
  onToggle: (id: string) => void;
  onQuantity: (id: string, delta: number) => void;
  onEdit: (item: ShoppingItem) => void;
  onDelete: (item: ShoppingItem) => void;
}

function ShoppingItemRowBase({
  item,
  swipe = false,
  onToggle,
  onQuantity,
  onEdit,
  onDelete,
}: ShoppingItemRowProps) {
  const { colors } = useTheme();
  const row = (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <PickCheckbox
        checked={item.purchased}
        label={`${item.name}, quantity ${item.quantity}`}
        onToggle={() => onToggle(item.id)}
      />
      <View style={styles.middle}>
        <AppText
          variant="body"
          secondary={item.purchased}
          style={item.purchased ? styles.struck : undefined}
        >
          {item.name}
        </AppText>
        <QuantityStepper
          name={item.name}
          quantity={item.quantity}
          onDecrement={() => onQuantity(item.id, -1)}
          onIncrement={() => onQuantity(item.id, 1)}
        />
      </View>
      <IconButton
        icon={Pencil}
        label={`Edit ${item.name}`}
        onPress={() => onEdit(item)}
      />
      <IconButton
        icon={Trash2}
        label={`Delete ${item.name}`}
        color={colors.danger}
        onPress={() => onDelete(item)}
      />
    </View>
  );
  if (!swipe) return row;
  return (
    <Swipeable overshootRight={false} renderRightActions={() => (
      <View style={styles.swipeAction} importantForAccessibility="no-hide-descendants">
        <IconButton icon={Trash2} label={`Remove ${item.name}`} color={colors.danger} onPress={() => onDelete(item)} />
      </View>
    )}>
      {row}
    </Swipeable>
  );
}

export const ShoppingItemRow = memo(ShoppingItemRowBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: BORDER_WIDTH / 2,
    borderRadius: radius.lg,
    paddingRight: spacing.xs,
    marginBottom: spacing.sm,
  },
  swipeAction: { justifyContent: "center", paddingHorizontal: spacing.sm },
  middle: { flex: 1, paddingVertical: spacing.xs },
  struck: { textDecorationLine: "line-through" },
});
