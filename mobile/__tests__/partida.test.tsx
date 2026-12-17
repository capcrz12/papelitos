import { act, fireEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const press = (text: string) => fireEvent.press(screen.getByText(text));
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

// Expo Router añade `getPathname` a `screen`, pero no lo declara en sus tipos.
const getPathname = () =>
  (screen as unknown as { getPathname: () => string }).getPathname();

const addPlayer = (teamIndex: number, name: string) => {
  const input = screen.getAllByPlaceholderText("Nombre del jugador")[teamIndex];
  fireEvent.changeText(input, name);
  fireEvent(input, "submitEditing");
};

/** Va de la portada a la carga de palabras con dos equipos de dos. */
const createMatch = () => {
  renderRouter("./app");
  press("Crear partida");
  ["Ana", "Beto"].forEach((name) => addPlayer(0, name));
  ["Carla", "Dani"].forEach((name) => addPlayer(1, name));
  press("Comenzar partida");
  wait(1000);
};

const writeWords = (words: string[]) => {
  press("Ya lo tiene");
  words.forEach((word, index) =>
    fireEvent.changeText(
      screen.getByPlaceholderText(`Escribe palabra ${index + 1}`),
      word,
    ),
  );
};

const submitAllWords = () => {
  for (let player = 0; player < 4; player += 1) {
    writeWords([1, 2, 3].map((n) => `palabra ${player}${n}`));
    press(player === 3 ? "Empezar partida" : "Guardar y siguiente jugador");
  }
  wait(1000);
};

const startTurn = () => {
  press("Iniciar turno");
  // La cuenta atrás programa un temporizador nuevo en cada paso.
  [1, 2, 3].forEach(() => wait(1000));
};

it("juega una partida completa hasta el resultado", () => {
  createMatch();
  submitAllWords();

  for (let round = 1; round <= 4; round += 1) {
    expect(screen.getByText(`Ronda ${round}`)).toBeTruthy();
    press("Listo");
    startTurn();
    for (let word = 0; word < 12; word += 1) press("Correcto");
  }

  expect(getPathname()).toBe("/final-results");
  expect(screen.getByText("Empate")).toBeTruthy();

  press("Nueva partida");
  expect(getPathname()).toBe("/teams");
  expect(screen.getByText("Ana")).toBeTruthy();
});

it("cede el turno al acabar el tiempo", () => {
  createMatch();
  submitAllWords();
  press("Listo");
  expect(screen.getByText("Ana")).toBeTruthy();

  startTurn();
  press("Correcto");
  wait(30000);

  expect(screen.getByText("Ana acertó 1 palabra en su turno.")).toBeTruthy();
  expect(screen.getByText("Carla")).toBeTruthy();
});

it("mantiene los ajustes guardados en la pantalla de equipos", () => {
  renderRouter("./app", { initialUrl: "/teams" });
  act(() => router.push("/config"));
  press("45s");
  press("Guardar y volver");

  expect(getPathname()).toBe("/teams");
  expect(screen.getByText(/45s · 3 palabras/)).toBeTruthy();
});
