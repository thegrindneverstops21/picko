import { StyleSheet, View } from "react-native";
import { spacing } from "../../design/tokens";
import { AppText } from "../ui/AppText";

export function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <View style={styles.container} accessible>
      <AppText variant="title">{title}</AppText>
      <AppText secondary style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: spacing.xxl, gap: spacing.sm },
  message: { textAlign: "center" },
});
