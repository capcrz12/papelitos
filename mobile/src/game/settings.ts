import type { MatchSettings } from "./types";

export const DEFAULT_SETTINGS: MatchSettings = {
  timePerTurn: 30,
  wordsPerPlayer: 3,
  skipsPerTurn: 1,
  rounds: [true, true, true, true],
  showIndividualStats: false,
};

export const TIME_OPTIONS = [20, 25, 30, 45, 60];
export const WORDS_OPTIONS = [2, 3, 4, 5, 6];
export const SKIP_OPTIONS = [1, 2, 3, null];
