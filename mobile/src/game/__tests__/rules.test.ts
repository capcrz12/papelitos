import { seededRandom, shuffle } from "../random";
import { getRanking, getWinners, sortByScore } from "../results";
import { DEFAULT_SETTINGS, findGameMode, formatRules } from "../settings";
import { getEnabledRounds } from "../rounds";
import {
  addNextTeam,
  assignRandomTeams,
  getTeamPlayers,
  getTeamsWithFewPlayers,
} from "../teams";

describe("shuffle", () => {
  it("conserva los elementos y no modifica el original", () => {
    const values = [1, 2, 3, 4, 5];
    const result = shuffle(values, seededRandom(1));
    expect([...result].sort()).toEqual(values);
    expect(values).toEqual([1, 2, 3, 4, 5]);
  });

  it("da el mismo orden con la misma semilla", () => {
    const values = ["a", "b", "c", "d", "e", "f"];
    expect(shuffle(values, seededRandom(3))).toEqual(
      shuffle(values, seededRandom(3)),
    );
  });
});

describe("equipos", () => {
  it("añade el primer equipo libre para no repetir color", () => {
    expect(addNextTeam([1, 2])).toEqual([1, 2, 3]);
    expect(addNextTeam([1, 2, 4, 5])).toEqual([1, 2, 3, 4, 5]);
  });

  it("no pasa de cinco equipos", () => {
    expect(addNextTeam([1, 2, 3, 4, 5])).toEqual([1, 2, 3, 4, 5]);
  });

  it("detecta los equipos con menos de dos jugadores", () => {
    const players = [
      { id: "a", name: "A", team: 1 },
      { id: "b", name: "B", team: 1 },
      { id: "c", name: "C", team: 2 },
    ];
    expect(getTeamsWithFewPlayers(players, [1, 2, 3])).toEqual([2, 3]);
  });
});

describe("equipos al azar", () => {
  const players = Array.from({ length: 8 }, (_, index) => ({
    id: String(index),
    name: `Jugador ${index}`,
    team: 1,
  }));

  it("reparte a todos en equipos equilibrados", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const result = assignRandomTeams(players, [1, 2, 4], seededRandom(seed));
      const sizes = [1, 2, 4].map((id) => getTeamPlayers(result, id).length);
      expect(sizes.sort()).toEqual([2, 3, 3]);
      expect(result.map(({ id }) => id).sort()).toEqual(
        players.map(({ id }) => id),
      );
    }
  });

  it("sortea qué equipo se queda con menos jugadores", () => {
    const smallest = Array.from({ length: 50 }, (_, seed) => {
      const result = assignRandomTeams(players, [1, 2, 3], seededRandom(seed));
      return [1, 2, 3].find((id) => getTeamPlayers(result, id).length === 2);
    });
    expect(new Set(smallest).size).toBe(3);
  });
});

describe("modos de juego", () => {
  it("reconoce un modo por sus reglas, sin mirar las preferencias", () => {
    expect(findGameMode({ ...DEFAULT_SETTINGS })?.name).toBe("Clásica");
    const custom = { ...DEFAULT_SETTINGS, timePerTurn: 45 };
    expect(findGameMode(custom)).toBeUndefined();
  });

  it("resume las reglas", () => {
    expect(formatRules(DEFAULT_SETTINGS)).toBe(
      "30s · 3 palabras · 1 pase · 4 rondas",
    );
    expect(
      formatRules({
        ...DEFAULT_SETTINGS,
        skipsPerTurn: null,
        rounds: [true, false, false, false],
      }),
    ).toBe("30s · 3 palabras · pases ilimitados · 1 ronda");
  });
});

describe("rondas", () => {
  it("siempre deja al menos una ronda", () => {
    expect(getEnabledRounds([false, false, false, false])).toEqual([1]);
  });
});

describe("resultado", () => {
  it("gana quien tiene más rondas aunque acierte menos", () => {
    expect(
      getWinners(
        { roundWins: { 1: 2, 2: 1 }, teamScores: { 1: 5, 2: 9 } },
        [1, 2],
      ),
    ).toEqual({ teamIds: [1], usedScoreTiebreak: false });
  });

  it("desempata por aciertos", () => {
    expect(
      getWinners(
        { roundWins: { 1: 1, 2: 1, 3: 0 }, teamScores: { 1: 5, 2: 6, 3: 9 } },
        [1, 2, 3],
      ),
    ).toEqual({ teamIds: [2], usedScoreTiebreak: true });
  });

  it("declara empate si coinciden rondas y aciertos", () => {
    expect(
      getWinners(
        { roundWins: { 1: 1, 2: 1 }, teamScores: { 1: 5, 2: 5 } },
        [1, 2],
      ).teamIds,
    ).toEqual([1, 2]);
  });

  it("clasifica por rondas y aciertos, y comparte puesto en los empates", () => {
    expect(
      getRanking(
        {
          roundWins: { 1: 1, 2: 2, 3: 1, 4: 0 },
          teamScores: { 1: 5, 2: 3, 3: 5, 4: 9 },
        },
        [1, 2, 3, 4],
      ),
    ).toEqual([
      { teamId: 2, position: 1 },
      { teamId: 1, position: 2 },
      { teamId: 3, position: 2 },
      { teamId: 4, position: 4 },
    ]);
  });

  it("ordena a los jugadores por aciertos", () => {
    const players = [
      { id: "a", name: "A", team: 1 },
      { id: "b", name: "B", team: 2 },
    ];
    expect(sortByScore(players, { b: 2 }).map(({ id }) => id)).toEqual([
      "b",
      "a",
    ]);
  });
});
