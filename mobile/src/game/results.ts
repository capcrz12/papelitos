import type { MatchResult, Player, PlayerScores } from "./types";

export interface Winners {
  /** Más de un equipo significa empate. */
  teamIds: number[];
  /** El ganador se decidió por el total de aciertos. */
  usedScoreTiebreak: boolean;
}

/** Gana quien tenga más rondas; si hay empate, quien tenga más aciertos. */
export const getWinners = (
  { roundWins, teamScores }: Pick<MatchResult, "roundWins" | "teamScores">,
  teamIds: number[],
): Winners => {
  const keepBest = (ids: number[], scores: Record<number, number>) => {
    const best = Math.max(...ids.map((id) => scores[id] ?? 0));
    return ids.filter((id) => (scores[id] ?? 0) === best);
  };

  const byRounds = keepBest(teamIds, roundWins);
  const winners = keepBest(byRounds, teamScores);
  return {
    teamIds: winners,
    usedScoreTiebreak: byRounds.length > 1 && winners.length === 1,
  };
};

export const sortByScore = (
  players: Player[],
  scores: PlayerScores,
): Player[] =>
  [...players].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0));

export interface RankedTeam {
  teamId: number;
  /** Los equipos empatados comparten puesto: 1, 1, 3. */
  position: number;
}

/** Clasificación por rondas ganadas y, a igualdad, por aciertos. */
export const getRanking = (
  { roundWins, teamScores }: Pick<MatchResult, "roundWins" | "teamScores">,
  teamIds: number[],
): RankedTeam[] => {
  const compare = (a: number, b: number) =>
    (roundWins[b] ?? 0) - (roundWins[a] ?? 0) ||
    (teamScores[b] ?? 0) - (teamScores[a] ?? 0);

  return [...teamIds].sort(compare).map((teamId, _, sorted) => ({
    teamId,
    position: sorted.findIndex((other) => compare(other, teamId) === 0) + 1,
  }));
};
