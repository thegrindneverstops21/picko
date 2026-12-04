import AsyncStorage from "@react-native-async-storage/async-storage";
import type { StorageAdapter } from "./storage";

export const asyncStorageAdapter: StorageAdapter = AsyncStorage;
