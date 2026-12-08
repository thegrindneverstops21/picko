import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_700Bold,
  useFonts,
} from "@expo-google-fonts/outfit";
import { Stack } from "expo-router";
import { useCallback, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider } from "react-redux";
import { HydrationGate } from "../src/components/feedback/HydrationGate";
import { ThemeProvider } from "../src/design/ThemeProvider";
import { asyncStorageAdapter } from "../src/persistence/asyncStorageAdapter";
import { hydrateStore, resetCorruptState } from "../src/persistence/hydration";
import { useBackgroundFlush } from "../src/persistence/useBackgroundFlush";
import { createAppStore } from "../src/store/store";
import { PersistenceContext } from "@/persistence/PersistanceContext";

const { store, persistence } = createAppStore(asyncStorageAdapter);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_700Bold,
  });

  const hydrate = useCallback(
    () => hydrateStore(store.dispatch, asyncStorageAdapter),
    [],
  );
  const reset = useCallback(
    () => resetCorruptState(store.dispatch, asyncStorageAdapter),
    [],
  );

  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  useBackgroundFlush(persistence.flush);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistenceContext.Provider value={{ retry: persistence.retry }}>
          <ThemeProvider>
            <HydrationGate onRetry={() => void hydrate()} onReset={reset}>
              <Stack screenOptions={{ headerShown: false }} />
            </HydrationGate>
          </ThemeProvider>
        </PersistenceContext.Provider>
      </Provider>
    </GestureHandlerRootView>
  );
}
