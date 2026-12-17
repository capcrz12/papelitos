export interface Player {
  id: string;
  name: string;
  team: number;
}

export interface MatchSettings {
  timePerTurn: number;
  wordsPerPlayer: number;
  /** `null` significa pases ilimitados. */
  skipsPerTurn: number | null;
  /** Una posición por ronda, en el orden de `ROUNDS`. */
  rounds: boolean[];
  showIndividualStats: boolean;
  sound: boolean;
  vibration: boolean;
}

export interface MatchSetup {
  players: Player[];
  teamIds: number[];
  settings: MatchSettings;
}

/** Puntos por id de equipo. */
export type TeamScores = Record<number, number>;
/** Puntos por id de jugador. */
export type PlayerScores = Record<string, number>;

export interface MatchResult {
  /** Quienes jugaron la partida, aunque después cambien los equipos. */
  players: Player[];
  teamIds: number[];
  teamScores: TeamScores;
  roundWins: TeamScores;
  playerScores: PlayerScores;
  roundPlayerScores: Record<number, PlayerScores>;
  enabledRounds: number[];
}
