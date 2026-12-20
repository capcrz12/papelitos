import AsyncStorage from "@react-native-async-storage/async-storage";
import { asRecord } from "./setupStorage";

const STORAGE_KEY = "querule.update.v1";

/** Tras «Más tarde», no se vuelve a avisar de la misma versión en estos días. */
export const DAYS_BETWEEN_PROMPTS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface UpdatePromptState {
  /** Versión de la tienda que se pospuso. */
  postponedVersion: string | null;
  /** Momento en que se pospuso, en milisegundos. */
  postponedAt: number;
}

export const parseUpdatePromptState = (
  json: string | null,
): UpdatePromptState => {
  let saved: Record<string, unknown> = {};
  try {
    saved = asRecord(JSON.parse(json ?? "{}"));
  } catch {}
  return {
    postponedVersion:
      typeof saved.postponedVersion === "string"
        ? saved.postponedVersion
        : null,
    postponedAt:
      typeof saved.postponedAt === "number" && saved.postponedAt >= 0
        ? saved.postponedAt
        : 0,
  };
};

export const shouldPromptUpdate = (
  storeVersion: string,
  { postponedVersion, postponedAt }: UpdatePromptState,
  now: number,
): boolean =>
  postponedVersion !== storeVersion ||
  now - postponedAt >= DAYS_BETWEEN_PROMPTS * DAY_MS;

export const loadUpdatePromptState = async (): Promise<UpdatePromptState> => {
  try {
    return parseUpdatePromptState(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return parseUpdatePromptState(null);
  }
};

export const postponeUpdate = async (
  storeVersion: string,
  now: number,
): Promise<void> => {
  const state: UpdatePromptState = {
    postponedVersion: storeVersion,
    postponedAt: now,
  };
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
};
