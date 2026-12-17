import {
  createMatch,
  formatSummary,
  getCurrentPlayer,
  getCurrentRoundId,
  getRoundWinner,
  matchReducer,
  type MatchAction,
  type MatchState,
} from "../match";
import { DEFAULT_SETTINGS } from "../settings";
import type { MatchSettings } from "../types";

const players = [
  { id: "ana", name: "Ana", team: 1 },
  { id: "beto", name: "Beto", team: 1 },
  { id: "carla", name: "Carla", team: 2 },
  { id: "dani", name: "Dani", team: 2 },
];

const newMatch = (
  words = ["sol", "luna", "mar"],
  settings: Partial<MatchSettings> = {},
) =>
  createMatch({
    setup: {
      players,
      teamIds: [1, 2],
      settings: { ...DEFAULT_SETTINGS, ...settings },
    },
    words,
    seed: 7,
  });

const run = (state: MatchState, ...types: MatchAction["type"][]) =>
  types.reduce((current, type) => matchReducer(current, { type }), state);

const beginTurn = (state: MatchState) =>
  run(state, "closeRoundIntro", "prepareTurn", "startTurn");

const sorted = (words: string[]) => [...words].sort();

describe("inicio", () => {
  it("baraja todas las palabras y empieza por el primer equipo", () => {
    const match = newMatch();
    expect(sorted(match.queue)).toEqual(["luna", "mar", "sol"]);
    expect(match.phase).toBe("roundIntro");
    expect(getCurrentPlayer(match)?.name).toBe("Ana");
  });

  it("usa solo las rondas activadas", () => {
    const match = newMatch(["sol"], { rounds: [false, true, false, true] });
    expect(match.enabledRounds).toEqual([2, 4]);
    expect(getCurrentRoundId(match)).toBe(2);
  });
});

describe("turno", () => {
  it("suma el acierto al equipo y al jugador, y pasa de palabra", () => {
    const start = beginTurn(newMatch());
    const match = run(start, "correct");
    expect(match.queue).toEqual(start.queue.slice(1));
    expect(match.teamScores).toEqual({ 1: 1, 2: 0 });
    expect(match.roundScores).toEqual({ 1: 1, 2: 0 });
    expect(match.playerScores).toEqual({ ana: 1 });
    expect(match.roundPlayerScores).toEqual({ 1: { ana: 1 } });
  });

  it("al pasar, manda la palabra al final y gasta un pase", () => {
    const start = beginTurn(newMatch());
    const [first, second, third] = start.queue;
    const match = run(start, "skip");
    expect(match.queue).toEqual([second, third, first]);
    expect(match.skipsLeft).toBe(0);
    expect(run(match, "skip")).toBe(match);
  });

  it("permite pasar sin límite con pases ilimitados", () => {
    const start = beginTurn(newMatch(undefined, { skipsPerTurn: null }));
    const match = run(start, "skip", "skip", "skip");
    expect(match.queue).toEqual(start.queue);
    expect(match.skipsLeft).toBeNull();
  });

  it("no gasta el pase si solo queda una palabra", () => {
    const match = beginTurn(newMatch(["sol"]));
    expect(run(match, "skip")).toBe(match);
    expect(match.skipsLeft).toBe(1);
  });

  it("al acabar el tiempo cede el turno y recupera los pases", () => {
    const match = run(beginTurn(newMatch()), "skip", "correct", "timeout");
    expect(match.phase).toBe("ready");
    expect(getCurrentPlayer(match)?.name).toBe("Carla");
    expect(match.skipsLeft).toBe(1);
    expect(match.guessedThisTurn).toBe(0);
    expect(match.queue).toHaveLength(2);
    expect(formatSummary(match.summary!)).toBe(
      "Ana acertó 1 palabra en su turno.",
    );
  });

  it("rota a los jugadores de cada equipo", () => {
    let match = newMatch();
    const order: (string | undefined)[] = [];
    for (let turn = 0; turn < 5; turn += 1) {
      order.push(getCurrentPlayer(match)?.name);
      match = run(beginTurn(match), "timeout");
    }
    expect(order).toEqual(["Ana", "Carla", "Beto", "Dani", "Ana"]);
  });

  it("ignora las acciones que no tocan en la fase actual", () => {
    const match = newMatch();
    expect(run(match, "correct", "skip", "timeout", "startTurn")).toBe(match);
  });
});

describe("pausa", () => {
  it("bloquea el turno hasta que se reanuda", () => {
    const paused = run(beginTurn(newMatch()), "pause");
    expect(paused.paused).toBe(true);
    expect(run(paused, "correct", "skip", "timeout")).toBe(paused);

    const resumed = run(paused, "resume", "correct");
    expect(resumed.paused).toBe(false);
    expect(resumed.teamScores[1]).toBe(1);
  });

  it("cancela la cuenta atrás sin perder el turno", () => {
    const ready = run(newMatch(), "closeRoundIntro");
    const match = run(ready, "prepareTurn", "pause");
    expect(match.phase).toBe("ready");
    expect(match.paused).toBe(false);
    expect(getCurrentPlayer(match)?.name).toBe("Ana");
  });

  it("no hace nada fuera del turno", () => {
    const match = newMatch();
    expect(run(match, "pause", "resume")).toBe(match);
  });
});

describe("rondas", () => {
  it("al acertar la última palabra muestra el resultado de la ronda", () => {
    const match = run(beginTurn(newMatch()), "correct", "correct", "correct");
    expect(match.phase).toBe("roundEnd");
    expect(getCurrentRoundId(match)).toBe(1);
    expect(getRoundWinner(match.roundScores)).toBe(1);
    expect(match.roundWins).toEqual({ 1: 1, 2: 0 });
  });

  it("la siguiente ronda repone las palabras y cambia de equipo", () => {
    const match = run(
      beginTurn(newMatch()),
      "correct",
      "correct",
      "correct",
      "nextRound",
    );
    expect(match.phase).toBe("roundIntro");
    expect(getCurrentRoundId(match)).toBe(2);
    expect(match.roundScores).toEqual({ 1: 0, 2: 0 });
    expect(match.teamScores).toEqual({ 1: 3, 2: 0 });
    expect(sorted(match.queue)).toEqual(["luna", "mar", "sol"]);
    expect(getCurrentPlayer(match)?.name).toBe("Carla");
    expect(match.summary).toBeNull();
  });

  it("no da la ronda a nadie si hay empate", () => {
    let match = run(beginTurn(newMatch(["sol", "mar"])), "correct", "timeout");
    match = run(beginTurn(match), "correct");
    expect(getRoundWinner(match.roundScores)).toBeNull();
    expect(match.roundWins).toEqual({ 1: 0, 2: 0 });
  });

  it("termina la partida tras la última ronda activa", () => {
    const settings = { rounds: [true, false, false, true] };
    let match = run(
      beginTurn(newMatch(["sol"], settings)),
      "correct",
      "nextRound",
    );
    expect(getCurrentRoundId(match)).toBe(4);
    match = run(beginTurn(match), "correct");
    expect(match.phase).toBe("finished");
    expect(match.roundWins).toEqual({ 1: 1, 2: 1 });
  });
});
