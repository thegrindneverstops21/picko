import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SaveErrorBanner } from "../src/components/feedback/SaveErrorBanner";
import { AppButton } from "../src/components/ui/AppButton";
import { AppInput } from "../src/components/ui/AppInput";
import { AppText } from "../src/components/ui/AppText";
import { useTheme } from "../src/design/ThemeProvider";
import { spacing } from "../src/design/tokens";
import {
  deleteCategory,
  saveCategory,
} from "../src/features/categories/categoryCommands";
import { categorySelectors } from "../src/features/categories/categoriesSlice";
import { useAppDispatch, useAppSelector } from "../src/store/hook";

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const categories = useAppSelector(categorySelectors.selectAll);
  const [name, setName] = useState("");
  const [id, setId] = useState<string>();
  const [error, setError] = useState<string>();
  const reset = () => {
    setId(undefined);
    setName("");
    setError(undefined);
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
        <AppButton
          label="Home"
          variant="secondary"
          onPress={() => router.dismissTo("/")}
        />
        <AppText variant="heading" accessibilityRole="header">
          Categories
        </AppText>
        <AppInput
          label={id ? "Rename category" : "New category name"}
          value={name}
          onChangeText={setName}
          error={error}
        />
        <AppButton
          label={id ? "Save category" : "Create category"}
          onPress={() => {
            const result = dispatch(saveCategory(name, id));
            if (result.ok) reset();
            else setError(result.error);
          }}
        />
        {id && (
          <AppButton
            label="Cancel rename"
            variant="secondary"
            onPress={reset}
          />
        )}
        {categories.map((category) =>
          category.isCustom ? (
            <AppButton
              key={category.id}
              label={category.name}
              variant="secondary"
              onPress={() =>
                Alert.alert(category.name, undefined, [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Rename",
                    onPress: () => {
                      setId(category.id);
                      setName(category.name);
                      setError(undefined);
                    },
                  },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () =>
                      Alert.alert(
                        "Delete category?",
                        "Its items will move to Other.",
                        [
                          { text: "Cancel", style: "cancel" },
                          {
                            text: "Delete",
                            style: "destructive",
                            onPress: () => {
                              const result = dispatch(
                                deleteCategory(category.id),
                              );
                              if (result.ok) reset();
                              else setError(result.error);
                            },
                          },
                        ],
                      ),
                  },
                ])
              }
            />
          ) : (
            <AppText key={category.id}>{category.name}</AppText>
          ),
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
});
