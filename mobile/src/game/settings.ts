import type { MatchSettings } from "./types";

/** Ajustes que definen cómo es la partida; los demás son preferencias. */
export type MatchRules = Pick<
  MatchSettings,
  "timePerTurn" | "wordsPerPlayer" | "skipsPerTurn" | "rounds"
>;

/** Conserva las reglas de una partida, pero con las preferencias actuales. */
export const withPreferences = (
  settings: MatchSettings,
  { showIndividualStats, sound, vibration }: MatchSettings,
): MatchSettings => ({ ...settings, showIndividualStats, sound, vibration });

export interface GameMode {
  id: string;
  name: string;
  rules: MatchRules;
}

const CLASSIC_RULES: MatchRules = {
  timePerTurn: 30,
  wordsPerPlayer: 3,
  skipsPerTurn: 1,
  rounds: [true, true, true, true],
};

export const GAME_MODES: GameMode[] = [
  {
    id: "quick",
    name: "Rápida",
    rules: {
      timePerTurn: 30,
      wordsPerPlayer: 2,
      skipsPerTurn: 1,
      rounds: [true, true, true, false],
    },
  },
  { id: "classic", name: "Clásica", rules: CLASSIC_RULES },
];

export const DEFAULT_SETTINGS: MatchSettings = {
  ...CLASSIC_RULES,
  showIndividualStats: false,
  sound: true,
  vibration: true,
};

export const TIME_OPTIONS = [20, 25, 30, 45, 60];
export const WORDS_OPTIONS = [2, 3, 4, 5, 6];
export const SKIP_OPTIONS = [1, 2, 3, null];

/** Modo que coincide con las reglas, o `undefined` si son personalizadas. */
export const findGameMode = (rules: MatchRules): GameMode | undefined =>
  GAME_MODES.find(
    (mode) =>
      mode.rules.timePerTurn === rules.timePerTurn &&
      mode.rules.wordsPerPlayer === rules.wordsPerPlayer &&
      mode.rules.skipsPerTurn === rules.skipsPerTurn &&
      mode.rules.rounds.every((on, index) => on === rules.rounds[index]),
  );

export const formatRules = (rules: MatchRules): string => {
  const rounds = rules.rounds.filter(Boolean).length;
  const skips =
    rules.skipsPerTurn === null
      ? "pases ilimitados"
      : `${rules.skipsPerTurn} pase${rules.skipsPerTurn === 1 ? "" : "s"}`;
  return [
    `${rules.timePerTurn}s`,
    `${rules.wordsPerPlayer} palabras`,
    skips,
    `${rounds} ronda${rounds === 1 ? "" : "s"}`,
  ].join(" · ");
};
