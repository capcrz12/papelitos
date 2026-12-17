import { DEFAULT_SETTINGS } from "../../game/settings";
import { parseSetup } from "../setupStorage";

const setup = {
  players: [
    { id: "a", name: "Ana", team: 1 },
    { id: "b", name: "Beto", team: 3 },
  ],
  teamIds: [1, 3],
  settings: {
    timePerTurn: 45,
    wordsPerPlayer: 5,
    skipsPerTurn: null,
    rounds: [true, false, true, false],
    showIndividualStats: true,
    sound: false,
    vibration: true,
  },
};

it("recupera lo guardado tal cual", () => {
  expect(parseSetup(JSON.stringify(setup))).toEqual(setup);
});

it("devuelve null si no hay nada o está dañado", () => {
  expect(parseSetup(null)).toBeNull();
  expect(parseSetup("{roto")).toBeNull();
});

it("sustituye los valores no válidos por los de defecto", () => {
  expect(
    parseSetup(
      JSON.stringify({
        players: [{ id: "a", name: "Ana", team: 9 }, null, { name: "B" }],
        teamIds: [7],
        settings: { timePerTurn: -1, rounds: [false, false, false, false] },
      }),
    ),
  ).toEqual({ players: [], teamIds: [1, 2], settings: DEFAULT_SETTINGS });
});
