import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DEFAULT_SETTINGS,
  SKIP_OPTIONS,
  TIME_OPTIONS,
  WORDS_OPTIONS,
} from "../game/settings";
import { DEFAULT_TEAM_IDS, MIN_TEAMS, TEAMS } from "../game/teams";
import type { MatchSettings, MatchSetup, Player } from "../game/types";

const STORAGE_KEY = "querule.setup.v1";

export const asRecord = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};

const parseTeamIds = (value: unknown): number[] => {
  const saved = Array.isArray(value) ? value : [];
  const ids = TEAMS.map(({ id }) => id).filter((id) => saved.includes(id));
  return ids.length >= MIN_TEAMS ? ids : DEFAULT_TEAM_IDS;
};

const parsePlayers = (value: unknown, teamIds: number[]): Player[] =>
  (Array.isArray(value) ? value : []).flatMap((item) => {
    const { id, name, team } = asRecord(item);
    return typeof id === "string" &&
      typeof name === "string" &&
      name.trim() !== "" &&
      typeof team === "number" &&
      teamIds.includes(team)
      ? [{ id, name, team }]
      : [];
  });

const parseSettings = (value: unknown): MatchSettings => {
  const saved = asRecord(value);
  const oneOf = <T>(options: T[], option: unknown, fallback: T): T =>
    options.includes(option as T) ? (option as T) : fallback;
  const rounds = saved.rounds;

  return {
    timePerTurn: oneOf(
      TIME_OPTIONS,
      saved.timePerTurn,
      DEFAULT_SETTINGS.timePerTurn,
    ),
    wordsPerPlayer: oneOf(
      WORDS_OPTIONS,
      saved.wordsPerPlayer,
      DEFAULT_SETTINGS.wordsPerPlayer,
    ),
    skipsPerTurn: oneOf(
      SKIP_OPTIONS,
      saved.skipsPerTurn,
      DEFAULT_SETTINGS.skipsPerTurn,
    ),
    rounds:
      Array.isArray(rounds) &&
      rounds.length === DEFAULT_SETTINGS.rounds.length &&
      rounds.every((enabled) => typeof enabled === "boolean") &&
      rounds.some(Boolean)
        ? rounds
        : DEFAULT_SETTINGS.rounds,
    showIndividualStats: saved.showIndividualStats === true,
    sound: saved.sound !== false,
    vibration: saved.vibration !== false,
  };
};

/** Descarta lo que no sea válido, por si cambia el formato entre versiones. */
export const parseSetupData = (value: unknown): MatchSetup => {
  const saved = asRecord(value);
  const teamIds = parseTeamIds(saved.teamIds);
  return {
    teamIds,
    players: parsePlayers(saved.players, teamIds),
    settings: parseSettings(saved.settings),
  };
};

export const parseSetup = (json: string | null): MatchSetup | null => {
  if (json === null) return null;
  try {
    return parseSetupData(JSON.parse(json));
  } catch {
    return null;
  }
};

// Si el almacenamiento falla, se juega igual: solo se pierde el recordatorio.
export const loadSetup = async (): Promise<MatchSetup | null> => {
  try {
    return parseSetup(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

export const saveSetup = async (setup: MatchSetup): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
  } catch {}
};
