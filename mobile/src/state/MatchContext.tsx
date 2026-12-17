import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_SETTINGS } from "../game/settings";
import {
  addNextTeam,
  assignRandomTeams,
  DEFAULT_TEAM_IDS,
} from "../game/teams";
import { loadSetup, saveSetup } from "./setupStorage";
import type { MatchResult, MatchSettings, MatchSetup } from "../game/types";

interface MatchContextValue {
  setup: MatchSetup;
  words: string[];
  result: MatchResult | null;
  addPlayer: (name: string, team: number) => void;
  removePlayer: (playerId: string) => void;
  addTeam: () => void;
  removeTeam: (teamId: number) => void;
  shuffleTeams: () => void;
  saveSettings: (settings: MatchSettings) => void;
  setWords: (words: string[]) => void;
  setResult: (result: MatchResult) => void;
  clearPlayers: () => void;
}

const INITIAL_SETUP: MatchSetup = {
  players: [],
  teamIds: DEFAULT_TEAM_IDS,
  settings: DEFAULT_SETTINGS,
};

const MatchContext = createContext<MatchContextValue | null>(null);

const createPlayerId = () =>
  `${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;

/**
 * Datos de la partida que comparten las pantallas. Jugadores, equipos y ajustes
 * se guardan en el dispositivo; las palabras y el resultado, solo en memoria.
 */
export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [setup, setSetup] = useState(INITIAL_SETUP);
  const [words, setWords] = useState<string[]>([]);
  const [result, setResult] = useState<MatchResult | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    void loadSetup().then((saved) => {
      if (saved) setSetup(saved);
      setIsLoaded(true);
    });
  }, []);

  // Hasta terminar la carga no se guarda, para no pisar los datos anteriores.
  useEffect(() => {
    if (isLoaded) void saveSetup(setup);
  }, [isLoaded, setup]);

  const value = useMemo<MatchContextValue>(
    () => ({
      setup,
      words,
      result,
      addPlayer: (name, team) => {
        const player = { id: createPlayerId(), name, team };
        setSetup((previous) => ({
          ...previous,
          players: [...previous.players, player],
        }));
      },
      removePlayer: (playerId) =>
        setSetup((previous) => ({
          ...previous,
          players: previous.players.filter(({ id }) => id !== playerId),
        })),
      addTeam: () =>
        setSetup((previous) => ({
          ...previous,
          teamIds: addNextTeam(previous.teamIds),
        })),
      removeTeam: (teamId) =>
        setSetup((previous) => ({
          ...previous,
          teamIds: previous.teamIds.filter((id) => id !== teamId),
        })),
      shuffleTeams: () =>
        setSetup((previous) => ({
          ...previous,
          players: assignRandomTeams(previous.players, previous.teamIds),
        })),
      saveSettings: (settings) =>
        setSetup((previous) => ({ ...previous, settings })),
      setWords,
      setResult,
      clearPlayers: () =>
        setSetup((previous) => ({
          ...previous,
          players: [],
          teamIds: DEFAULT_TEAM_IDS,
        })),
    }),
    [setup, words, result],
  );

  return (
    <MatchContext.Provider value={value}>{children}</MatchContext.Provider>
  );
}

export function useMatch(): MatchContextValue {
  const value = useContext(MatchContext);
  if (!value) {
    throw new Error("useMatch debe usarse dentro de MatchProvider");
  }
  return value;
}
