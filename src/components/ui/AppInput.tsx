import type { ComponentRef, Ref } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import {
  BORDER_WIDTH,
  fontFamily,
  fontSize,
  radius,
  spacing,
  TOUCH_TARGET,
} from "../../design/tokens";
import { AppText } from "./AppText";

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
}

export function AppInput({
  label,
  error,
  inputRef,
  style,
  ...rest
}: AppInputProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        {...rest}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            color: colors.text,
            borderColor: error ? colors.danger : colors.border,
          },
          style,
        ]}
      />
      {error ? (
        <AppText
          variant="label"
          accessibilityLiveRegion="polite"
          style={{ color: colors.danger }}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  input: {
    minHeight: TOUCH_TARGET,
    borderWidth: BORDER_WIDTH,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.body,
  },
});
