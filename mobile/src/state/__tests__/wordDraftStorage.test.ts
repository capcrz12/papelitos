import type { Player } from "../../game/types";
import { parseWordDraft } from "../wordDraftStorage";

const ana: Player = { id: "a", name: "Ana", team: 1 };
const beto: Player = { id: "b", name: "Beto", team: 2 };
const carla: Player = { id: "c", name: "Carla", team: 1 };

const json = JSON.stringify({
  wordsPerPlayer: 2,
  submitted: { a: ["sol", "mar"], b: ["pez", "pan"] },
  typing: { playerId: "c", words: ["luna", ""] },
});

it("recupera lo entregado y lo que se estaba escribiendo", () => {
  // El orden puede cambiar si se repartieron los equipos de nuevo.
  expect(parseWordDraft(json, [carla, beto, ana], 2)).toEqual(JSON.parse(json));
});

it("descarta las palabras de quien ya no juega", () => {
  const draft = parseWordDraft(json, [ana, carla], 2);
  expect(draft?.submitted).toEqual({ a: ["sol", "mar"] });
});

it("si ya no falta nadie, el último repasa sus palabras", () => {
  expect(parseWordDraft(json, [ana, beto], 2)).toEqual({
    wordsPerPlayer: 2,
    submitted: { a: ["sol", "mar"] },
    typing: { playerId: "b", words: ["pez", "pan"] },
  });
});

it("descarta borradores dañados, de otros jugadores o de otros ajustes", () => {
  expect(parseWordDraft(null, [ana], 2)).toBeNull();
  expect(parseWordDraft("{roto", [ana], 2)).toBeNull();
  expect(parseWordDraft(json, [ana, beto], 3)).toBeNull();
  expect(parseWordDraft(json, [{ ...ana, id: "z" }], 2)).toBeNull();
  expect(parseWordDraft(json, [], 2)).toBeNull();
});
