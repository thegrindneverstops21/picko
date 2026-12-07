import { Minus, Plus } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { MAX_QUANTITY } from "../../features/items/validation";
import { AppText } from "../ui/AppText";
import { IconButton } from "../ui/IconButton";

interface QuantityStepperProps {
  name: string;
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function QuantityStepper({
  name,
  quantity,
  onDecrement,
  onIncrement,
}: QuantityStepperProps) {
  return (
    <View style={styles.row}>
      <IconButton
        icon={Minus}
        label={`Decrease quantity of ${name}`}
        disabled={quantity <= 1}
        onPress={onDecrement}
      />
      <AppText
        variant="title"
        numeric
        accessibilityLabel={`Quantity ${quantity}`}
        style={styles.value}
      >
        {quantity}
      </AppText>
      <IconButton
        icon={Plus}
        label={`Increase quantity of ${name}`}
        disabled={quantity >= MAX_QUANTITY}
        onPress={onIncrement}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  value: { minWidth: 44, textAlign: "center" },
});
