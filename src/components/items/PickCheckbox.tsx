import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { BORDER_WIDTH, radius, TOUCH_TARGET } from "../../design/tokens";

interface PickCheckboxProps {
  checked: boolean;
  label: string;
  onToggle: () => void;
}

export function PickCheckbox({ checked, label, onToggle }: PickCheckboxProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityHint={
        checked
          ? "Double tap to mark as not purchased"
          : "Double tap to mark as purchased"
      }
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.hitbox}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: colors.text,
            backgroundColor: checked ? colors.primary : colors.surface,
          },
        ]}
      >
        {checked ? (
          <Check size={20} strokeWidth={3.5} color={colors.onPrimary} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitbox: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: "center",
    justifyContent: "center",
  },
  box: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: BORDER_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-4deg" }],
  },
});
