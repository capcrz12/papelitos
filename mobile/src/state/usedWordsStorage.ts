import AsyncStorage from "@react-native-async-storage/async-storage";
import { addUsedWords } from "../game/suggestions";

const STORAGE_KEY = "querule.usedWords.v1";

/** Sugerencias ya jugadas en este dispositivo. */
export const loadUsedWords = async (): Promise<string[]> => {
  try {
    const saved: unknown = JSON.parse(
      (await AsyncStorage.getItem(STORAGE_KEY)) ?? "[]",
    );
    return Array.isArray(saved)
      ? saved.filter((word) => typeof word === "string")
      : [];
  } catch {
    return [];
  }
};

// Si el almacenamiento falla, solo puede repetirse alguna sugerencia.
export const rememberUsedWords = async (played: string[]): Promise<void> => {
  try {
    const used = addUsedWords(await loadUsedWords(), played);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(used));
  } catch {}
};
