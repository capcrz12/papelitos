import { shuffle, type Random } from "./random";
import type { Player } from "./types";

export interface Team {
  id: number;
  name: string;
  textColor: string;
  dot: string;
  tint: string;
  border: string;
}

export const TEAMS: Team[] = [
  {
    id: 1,
    name: "Azul",
    textColor: "#1d4ed8",
    dot: "#2563eb",
    tint: "#edf5ff",
    border: "#bfdbfe",
  },
  {
    id: 2,
    name: "Rojo",
    textColor: "#dc2626",
    dot: "#dc2626",
    tint: "#fff1f2",
    border: "#fecdd3",
  },
  {
    id: 3,
    name: "Verde",
    textColor: "#15803d",
    dot: "#16a34a",
    tint: "#f0fdf4",
    border: "#bbf7d0",
  },
  {
    id: 4,
    name: "Morado",
    textColor: "#7c3aed",
    dot: "#7c3aed",
    tint: "#f5f3ff",
    border: "#ddd6fe",
  },
  {
    id: 5,
    name: "Naranja",
    textColor: "#ea580c",
    dot: "#ea580c",
    tint: "#fff7ed",
    border: "#fed7aa",
  },
];

export const MIN_TEAMS = 2;
export const MAX_TEAMS = TEAMS.length;
export const MIN_PLAYERS_PER_TEAM = 2;
export const DEFAULT_TEAM_IDS = [1, 2];

export const getTeam = (teamId: number): Team =>
  TEAMS.find((team) => team.id === teamId) ?? TEAMS[0];

export const getTeamPlayers = (players: Player[], teamId: number): Player[] =>
  players.filter((player) => player.team === teamId);

/**
 * Añade el primer equipo libre, de modo que cada uno conserva su color aunque
 * antes se haya quitado otro. Devuelve la misma lista si ya están todos.
 */
export const addNextTeam = (teamIds: number[]): number[] => {
  const free = TEAMS.find((team) => !teamIds.includes(team.id));
  return free ? [...teamIds, free.id].sort((a, b) => a - b) : teamIds;
};

export const getTeamsWithFewPlayers = (
  players: Player[],
  teamIds: number[],
): number[] =>
  teamIds.filter(
    (teamId) => getTeamPlayers(players, teamId).length < MIN_PLAYERS_PER_TEAM,
  );

/**
 * Reparte a los jugadores al azar en equipos que difieren como mucho en uno.
 * También se sortea a qué equipos les toca un jugador más.
 */
export const assignRandomTeams = (
  players: Player[],
  teamIds: number[],
  random: Random = Math.random,
): Player[] => {
  const teams = shuffle(teamIds, random);
  return shuffle(players, random).map((player, index) => ({
    ...player,
    team: teams[index % teams.length],
  }));
};
