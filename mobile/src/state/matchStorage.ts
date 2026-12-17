import AsyncStorage from "@react-native-async-storage/async-storage";
import { type MatchPhase, type MatchState } from "../game/match";
import { asRecord, parseSetupData } from "./setupStorage";

const STORAGE_KEY = "querule.match.v1";

export interface SavedMatch {
  match: MatchState;
  /** Segundos que quedaban en el turno en curso. */
  turnTimeLeft: number;
}

/** Una partida terminada no se guarda, así que "finished" no es válida. */
const RESUMABLE_PHASES: MatchPhase[] = [
  "roundIntro",
  "ready",
  "countdown",
  "turn",
  "roundEnd",
];

const isWordList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((word) => typeof word === "string");

const isScores = (value: unknown): boolean =>
  value !== null &&
  typeof value === "object" &&
  Object.values(value).every((score) => typeof score === "number");

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === "number" && value > 0;

/**
 * Comprueba la partida guardada y la deja lista para seguir: un turno a medias
 * vuelve en pausa y una cuenta atrás se cancela.
 */
export const parseSavedMatch = (json: string | null): SavedMatch | null => {
  if (json === null) return null;
  try {
    const saved = asRecord(JSON.parse(json));
    const match = asRecord(saved.match) as unknown as MatchState;
    const setup = parseSetupData(match.setup);

    const isValid =
      RESUMABLE_PHASES.includes(match.phase) &&
      setup.teamIds.every((id) => setup.players.some((p) => p.team === id)) &&
      setup.teamIds.includes(match.currentTeamId) &&
      isWordList(match.words) &&
      match.words.length > 0 &&
      isWordList(match.queue) &&
      (match.queue.length > 0 || match.phase === "roundEnd") &&
      Array.isArray(match.enabledRounds) &&
      typeof match.enabledRounds[match.roundIndex] === "number" &&
      [
        match.turnsPlayed,
        match.teamScores,
        match.roundScores,
        match.roundWins,
        match.playerScores,
      ].every(isScores) &&
      Object.values(asRecord(match.roundPlayerScores)).every(isScores) &&
      typeof match.seed === "number" &&
      isPositiveNumber(saved.turnTimeLeft);
    if (!isValid) return null;

    return {
      match: {
        ...match,
        setup,
        phase: match.phase === "countdown" ? "ready" : match.phase,
        paused: match.phase === "turn",
      },
      turnTimeLeft: saved.turnTimeLeft as number,
    };
  } catch {
    return null;
  }
};

// Si el almacenamiento falla, se juega igual: solo se pierde poder continuar.
export const loadMatch = async (): Promise<SavedMatch | null> => {
  try {
    return parseSavedMatch(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

export const saveMatch = async (saved: SavedMatch): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {}
};

export const clearMatch = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {}
};
