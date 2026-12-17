import { createMatch, matchReducer, type MatchAction } from "../../game/match";
import { DEFAULT_SETTINGS } from "../../game/settings";
import { parseSavedMatch } from "../matchStorage";

const newMatch = (...types: MatchAction["type"][]) =>
  types.reduce(
    (match, type) => matchReducer(match, { type }),
    createMatch({
      setup: {
        players: [
          { id: "a", name: "Ana", team: 1 },
          { id: "b", name: "Beto", team: 2 },
        ],
        teamIds: [1, 2],
        settings: DEFAULT_SETTINGS,
      },
      words: ["sol", "mar"],
      seed: 1,
    }),
  );

const restore = (match: unknown, turnTimeLeft: unknown = 12) =>
  parseSavedMatch(JSON.stringify({ match, turnTimeLeft }));

it("recupera un turno a medias en pausa y con el tiempo que quedaba", () => {
  const match = newMatch(
    "closeRoundIntro",
    "prepareTurn",
    "startTurn",
    "correct",
  );
  expect(restore(match)).toEqual({
    match: { ...match, paused: true },
    turnTimeLeft: 12,
  });
});

it("cancela una cuenta atrás interrumpida", () => {
  const restored = restore(newMatch("closeRoundIntro", "prepareTurn"));
  expect(restored?.match.phase).toBe("ready");
  expect(restored?.match.paused).toBe(false);
});

it("descarta partidas dañadas o terminadas", () => {
  const match = newMatch();
  expect(parseSavedMatch(null)).toBeNull();
  expect(parseSavedMatch("{roto")).toBeNull();
  expect(restore({ ...match, phase: "finished" })).toBeNull();
  expect(restore({ ...match, queue: [] })).toBeNull();
  expect(restore({ ...match, teamScores: null })).toBeNull();
  expect(restore({ ...match, roundIndex: 8 })).toBeNull();
  expect(restore(match, 0)).toBeNull();
});
