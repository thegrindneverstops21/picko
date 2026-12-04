import { createAction } from "@reduxjs/toolkit";
import type { PersistedData } from "./persistedTypes";

export const hydrated = createAction<PersistedData | null>('persistence/hydrated');