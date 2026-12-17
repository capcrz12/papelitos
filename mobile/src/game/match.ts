import { seededRandom, shuffle } from "./random";
import { getEnabledRounds } from "./rounds";
import { getTeam, getTeamPlayers } from "./teams";
import type {
  MatchResult,
  MatchSetup,
  Player,
  PlayerScores,
  TeamScores,
} from "./types";

export type MatchPhase =
  "roundIntro" | "ready" | "countdown" | "turn" | "finished";

export type MatchSummary =
  | { type: "turn"; playerName: string; guessed: number }
  | { type: "round"; roundId: number; winnerTeamId: number | null };

export interface MatchState {
  setup: MatchSetup;
  words: string[];
  enabledRounds: number[];
  phase: MatchPhase;
  /** Solo puede ser `true` durante un turno. */
  paused: boolean;
  roundIndex: number;
  currentTeamId: number;
  /** Turnos jugados por cada equipo; decide a qué jugador le toca. */
  turnsPlayed: TeamScores;
  /** Palabras pendientes de la ronda. La primera es la que está en juego. */
  queue: string[];
  skipsLeft: number | null;
  guessedThisTurn: number;
  teamScores: TeamScores;
  roundScores: TeamScores;
  roundWins: TeamScores;
  playerScores: PlayerScores;
  roundPlayerScores: Record<number, PlayerScores>;
  summary: MatchSummary | null;
  /** Semilla del próximo barajado. Mantiene puro el reducer. */
  seed: number;
}

export type MatchAction =
  | { type: "closeRoundIntro" }
  | { type: "prepareTurn" }
  | { type: "startTurn" }
  | { type: "correct" }
  | { type: "skip" }
  | { type: "timeout" }
  | { type: "pause" }
  | { type: "resume" };

const increment = <K extends string | number>(
  scores: Record<K, number>,
  key: K,
): Record<K, number> => ({ ...scores, [key]: (scores[key] ?? 0) + 1 });

const zeroScores = (teamIds: number[]): TeamScores =>
  Object.fromEntries(teamIds.map((teamId) => [teamId, 0]));

const shuffleWords = (words: string[], seed: number) => ({
  queue: shuffle(words, seededRandom(seed)),
  seed: seed + 1,
});

export const createMatch = ({
  setup,
  words,
  seed,
}: {
  setup: MatchSetup;
  words: string[];
  seed: number;
}): MatchState => ({
  setup,
  words,
  enabledRounds: getEnabledRounds(setup.settings.rounds),
  phase: "roundIntro",
  paused: false,
  roundIndex: 0,
  currentTeamId: setup.teamIds[0],
  turnsPlayed: zeroScores(setup.teamIds),
  skipsLeft: setup.settings.skipsPerTurn,
  guessedThisTurn: 0,
  teamScores: zeroScores(setup.teamIds),
  roundScores: zeroScores(setup.teamIds),
  roundWins: zeroScores(setup.teamIds),
  playerScores: {},
  roundPlayerScores: {},
  summary: null,
  ...shuffleWords(words, seed),
});

export const getCurrentRoundId = (state: MatchState): number =>
  state.enabledRounds[state.roundIndex];

export const getCurrentPlayer = (state: MatchState): Player | undefined => {
  const players = getTeamPlayers(state.setup.players, state.currentTeamId);
  return players[state.turnsPlayed[state.currentTeamId] % players.length];
};

const isPlaying = (state: MatchState): boolean =>
  state.phase === "turn" && !state.paused;

/** Con una sola palabra no hay otra a la que pasar, así que no se gasta pase. */
export const canSkip = (state: MatchState): boolean =>
  isPlaying(state) &&
  state.queue.length > 1 &&
  (state.skipsLeft === null || state.skipsLeft > 0);

export const getMatchResult = (state: MatchState): MatchResult => ({
  teamScores: state.teamScores,
  roundWins: state.roundWins,
  playerScores: state.playerScores,
  roundPlayerScores: state.roundPlayerScores,
  enabledRounds: state.enabledRounds,
});

export const formatSummary = (summary: MatchSummary): string => {
  if (summary.type === "turn") {
    const plural = summary.guessed === 1 ? "" : "s";
    return `${summary.playerName} acertó ${summary.guessed} palabra${plural} en su turno.`;
  }

  return summary.winnerTeamId === null
    ? `Fin de ronda ${summary.roundId}. Empate.`
    : `Fin de ronda ${summary.roundId}. Gana ${getTeam(summary.winnerTeamId).name}.`;
};

/** Equipo con más aciertos en la ronda, o `null` si hay empate. */
const getRoundWinner = (roundScores: TeamScores): number | null => {
  const best = Math.max(...Object.values(roundScores));
  const winners = Object.keys(roundScores)
    .map(Number)
    .filter((teamId) => roundScores[teamId] === best);
  return winners.length === 1 ? winners[0] : null;
};

/** Cede el turno al siguiente equipo y deja listo el marcador del turno. */
const passTurn = (state: MatchState): MatchState => {
  const { teamIds, settings } = state.setup;
  const nextIndex = (teamIds.indexOf(state.currentTeamId) + 1) % teamIds.length;
  return {
    ...state,
    turnsPlayed: increment(state.turnsPlayed, state.currentTeamId),
    currentTeamId: teamIds[nextIndex],
    skipsLeft: settings.skipsPerTurn,
    guessedThisTurn: 0,
  };
};

const completeRound = (state: MatchState): MatchState => {
  const winnerTeamId = getRoundWinner(state.roundScores);
  const finished: MatchState = {
    ...state,
    roundWins:
      winnerTeamId === null
        ? state.roundWins
        : increment(state.roundWins, winnerTeamId),
    summary: {
      type: "round",
      roundId: getCurrentRoundId(state),
      winnerTeamId,
    },
  };

  if (state.roundIndex >= state.enabledRounds.length - 1) {
    return { ...finished, phase: "finished" };
  }

  return {
    ...passTurn(finished),
    phase: "roundIntro",
    roundIndex: state.roundIndex + 1,
    roundScores: zeroScores(state.setup.teamIds),
    ...shuffleWords(state.words, state.seed),
  };
};

const scoreWord = (state: MatchState): MatchState => {
  const player = getCurrentPlayer(state);
  if (!player) return state;

  const roundId = getCurrentRoundId(state);
  const scored: MatchState = {
    ...state,
    queue: state.queue.slice(1),
    guessedThisTurn: state.guessedThisTurn + 1,
    teamScores: increment(state.teamScores, player.team),
    roundScores: increment(state.roundScores, player.team),
    playerScores: increment(state.playerScores, player.id),
    roundPlayerScores: {
      ...state.roundPlayerScores,
      [roundId]: increment(state.roundPlayerScores[roundId] ?? {}, player.id),
    },
  };

  return scored.queue.length === 0 ? completeRound(scored) : scored;
};

const skipWord = (state: MatchState): MatchState => {
  const [current, ...rest] = state.queue;
  return {
    ...state,
    queue: [...rest, current],
    skipsLeft: state.skipsLeft === null ? null : state.skipsLeft - 1,
  };
};

const endTurn = (state: MatchState): MatchState => ({
  ...passTurn(state),
  phase: "ready",
  summary: {
    type: "turn",
    playerName: getCurrentPlayer(state)?.name ?? "",
    guessed: state.guessedThisTurn,
  },
  // Las palabras que quedan se mezclan para que no salgan en el mismo orden.
  ...shuffleWords(state.queue, state.seed),
});

/** Reglas de la partida. Las acciones fuera de su fase no tienen efecto. */
export const matchReducer = (
  state: MatchState,
  action: MatchAction,
): MatchState => {
  switch (action.type) {
    case "closeRoundIntro":
      return state.phase === "roundIntro"
        ? { ...state, phase: "ready" }
        : state;
    case "prepareTurn":
      return state.phase === "ready"
        ? { ...state, phase: "countdown", summary: null }
        : state;
    case "startTurn":
      return state.phase === "countdown" ? { ...state, phase: "turn" } : state;
    case "correct":
      return isPlaying(state) ? scoreWord(state) : state;
    case "skip":
      return canSkip(state) ? skipWord(state) : state;
    case "timeout":
      return isPlaying(state) ? endTurn(state) : state;
    case "pause":
      // En la cuenta atrás aún no ha empezado el turno: basta con cancelarla.
      if (state.phase === "countdown") return { ...state, phase: "ready" };
      return isPlaying(state) ? { ...state, paused: true } : state;
    case "resume":
      return state.paused ? { ...state, paused: false } : state;
  }
};
