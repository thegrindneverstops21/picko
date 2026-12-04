import { Text, type TextProps } from "react-native";
import { useTheme } from "../../design/ThemeProvider";
import { fontFamily, fontSize } from "../../design/tokens";

type Variant = "display" | "heading" | "title" | "body" | "label" | "caption";

const VARIANT_STYLES = {
  display: { fontFamily: fontFamily.bold, fontSize: fontSize.display },
  heading: { fontFamily: fontFamily.bold, fontSize: fontSize.heading },
  title: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
  body: { fontFamily: fontFamily.regular, fontSize: fontSize.body },
  label: { fontFamily: fontFamily.medium, fontSize: fontSize.label },
  caption: { fontFamily: fontFamily.regular, fontSize: fontSize.caption },
} as const;

interface AppTextProps extends TextProps {
  variant?: Variant;
  secondary?: boolean;
  numeric?: boolean;
}

export function AppText({
  variant = "body",
  secondary = false,
  numeric = false,
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        VARIANT_STYLES[variant],
        { color: secondary ? colors.textSecondary : colors.text },
        numeric ? { fontVariant: ["tabular-nums"] } : null,
        style,
      ]}
    >
      {rest.children}
    </Text>
  );
}
