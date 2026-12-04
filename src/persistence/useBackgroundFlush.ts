import { useEffect } from "react";
import { AppState } from "react-native";

export function useBackgroundFlush(flush: () => Promise<void>): void {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") void flush();
    });
    return () => subscription.remove();
  }, [flush]);
}
