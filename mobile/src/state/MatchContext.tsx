import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_SETTINGS, withPreferences } from "../game/settings";
import {
  addNextTeam,
  assignRandomTeams,
  DEFAULT_TEAM_IDS,
} from "../game/teams";
import { clearMatch, type SavedMatch } from "./matchStorage";
import { loadSetup, saveSetup } from "./setupStorage";
import { rememberUsedWords } from "./usedWordsStorage";
import { clearWordDraft } from "./wordDraftStorage";
import type { MatchResult, MatchSettings, MatchSetup } from "../game/types";

interface MatchContextValue {
  setup: MatchSetup;
  words: string[];
  /** Partida recuperada con la que debe empezar la pantalla de juego. */
  resumedMatch: SavedMatch | null;
  result: MatchResult | null;
  addPlayer: (name: string, team: number) => void;
  removePlayer: (playerId: string) => void;
  addTeam: () => void;
  removeTeam: (teamId: number) => void;
  shuffleTeams: () => void;
  saveSettings: (settings: MatchSettings) => void;
  startMatch: (words: string[]) => void;
  resumeMatch: (saved: SavedMatch) => void;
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
 * se guardan en el dispositivo; la partida en curso la guarda `matchStorage`.
 */
export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [setup, setSetup] = useState(INITIAL_SETUP);
  const [words, setWords] = useState<string[]>([]);
  const [resumedMatch, setResumedMatch] = useState<SavedMatch | null>(null);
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
      resumedMatch,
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
      startMatch: (newWords) => {
        void clearWordDraft();
        void rememberUsedWords(newWords);
        setWords(newWords);
        setResumedMatch(null);
      },
      // La partida lleva sus propios jugadores y reglas: `setup` no se toca
      // para no perder lo que se haya cambiado desde entonces.
      resumeMatch: (saved) => {
        const { match } = saved;
        const settings = withPreferences(match.setup.settings, setup.settings);
        setWords(match.words);
        setResumedMatch({
          ...saved,
          match: { ...match, setup: { ...match.setup, settings } },
        });
      },
      setResult,
      clearPlayers: () => {
        // La partida a medias también contiene los nombres.
        void clearMatch();
        void clearWordDraft();
        setSetup((previous) => ({
          ...previous,
          players: [],
          teamIds: DEFAULT_TEAM_IDS,
        }));
      },
    }),
    [setup, words, resumedMatch, result],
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
