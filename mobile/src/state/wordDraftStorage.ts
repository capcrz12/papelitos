import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Player } from "../game/types";
import { asRecord } from "./setupStorage";

const STORAGE_KEY = "querule.words.v1";

/** Palabras que se están escribiendo antes de empezar la partida. */
export interface WordDraft {
  wordsPerPlayer: number;
  /** Palabras ya entregadas, por id de jugador. */
  submitted: Record<string, string[]>;
  /** Lo que lleva escrito el jugador actual. */
  typing: { playerId: string; words: string[] };
}

const isWordList = (value: unknown, length: number): value is string[] =>
  Array.isArray(value) &&
  value.length === length &&
  value.every((word) => typeof word === "string");

export const createEmptyWords = (wordsPerPlayer: number): string[] =>
  Array.from({ length: wordsPerPlayer }, () => "");

/** El primero que aún no ha entregado sus palabras. */
export const getPendingPlayer = (
  players: Player[],
  submitted: WordDraft["submitted"],
): Player | undefined => players.find(({ id }) => !submitted[id]);

export const hasWords = ({
  submitted,
  typing,
}: Pick<WordDraft, "submitted" | "typing">): boolean =>
  Object.keys(submitted).length > 0 ||
  typing.words.some((word) => word.trim() !== "");

/**
 * Adapta el borrador a los jugadores actuales: descarta las palabras de quien
 * ya no está. Devuelve `null` si no queda nada que aprovechar.
 */
export const parseWordDraft = (
  json: string | null,
  players: Player[],
  wordsPerPlayer: number,
): WordDraft | null => {
  if (json === null) return null;
  try {
    const saved = asRecord(JSON.parse(json));
    if (saved.wordsPerPlayer !== wordsPerPlayer) return null;

    const savedWords = asRecord(saved.submitted);
    const submitted = Object.fromEntries(
      players.flatMap(({ id }) => {
        const words = savedWords[id];
        return isWordList(words, wordsPerPlayer) ? [[id, words]] : [];
      }),
    );

    // Si solo faltaba alguien que ya no está, el último repasa las suyas: así
    // siempre queda un jugador que pulse «Empezar partida».
    const pending = getPendingPlayer(players, submitted);
    const player = pending ?? players[players.length - 1];
    if (!player) return null;

    const savedTyping = asRecord(saved.typing);
    let words = createEmptyWords(wordsPerPlayer);
    if (!pending) {
      words = submitted[player.id];
      delete submitted[player.id];
    } else if (
      savedTyping.playerId === player.id &&
      isWordList(savedTyping.words, wordsPerPlayer)
    ) {
      words = savedTyping.words;
    }

    const draft = {
      wordsPerPlayer,
      submitted,
      typing: { playerId: player.id, words },
    };
    return hasWords(draft) ? draft : null;
  } catch {
    return null;
  }
};

// Si el almacenamiento falla, se juega igual: solo se pierde el borrador.
export const loadWordDraft = async (
  players: Player[],
  wordsPerPlayer: number,
): Promise<WordDraft | null> => {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return parseWordDraft(json, players, wordsPerPlayer);
  } catch {
    return null;
  }
};

export const saveWordDraft = async (draft: WordDraft): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {}
};

export const clearWordDraft = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {}
};
