import { createContext, useContext } from "react";

interface PersistenceControls {
  retry: () => void;
}

export const PersistenceContext = createContext<PersistenceControls>({
  retry: () => undefined,
});

export function usePersistence(): PersistenceControls {
  return useContext(PersistenceContext);
}
