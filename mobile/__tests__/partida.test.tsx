import { act, fireEvent } from "@testing-library/react-native";
import { Alert, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer } from "expo-audio";
import { notificationAsync } from "expo-haptics";
import { shareAsync } from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { normalizeWord } from "../src/game/words";

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.useFakeTimers();
});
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

/** Simula que la app pasa a segundo plano. `AppState` ya está simulado. */
const leaveApp = () => {
  const { calls } = jest.mocked(AppState.addEventListener).mock;
  const listeners = calls.filter(([type]) => type === "change");
  act(() => listeners[listeners.length - 1][1]("background"));
};

/** Deja terminar las lecturas y escrituras pendientes. */
const finishStorage = () => act(async () => {});

const openApp = async (initialUrl = "/") => {
  renderRouter("./app", { initialUrl });
  await finishStorage();
};

/** Va de la portada a la carga de palabras con dos equipos de dos. */
const createMatch = async () => {
  await openApp();
  press("Jugar");
  ["Ana", "Beto"].forEach((name) => addPlayer(0, name));
  ["Carla", "Dani"].forEach((name) => addPlayer(1, name));
  press("Comenzar partida");
  wait(1000);
  await finishStorage();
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

it("juega una partida completa hasta el resultado", async () => {
  await createMatch();
  submitAllWords();

  for (let round = 1; round <= 4; round += 1) {
    expect(screen.getByText(`Ronda ${round}`)).toBeTruthy();
    press("Listo");
    startTurn();
    for (let word = 0; word < 12; word += 1) {
      press("Correcto");
      wait(400);
    }
    if (round < 4) {
      const winner = round % 2 === 1 ? "Azul" : "Rojo";
      expect(screen.getByText(`Gana ${winner}`)).toBeTruthy();
      press("Siguiente ronda");
    }
  }

  expect(getPathname()).toBe("/final-results");
  await finishStorage();
  expect(await AsyncStorage.getItem("querule.match.v1")).toBeNull();
  expect(screen.getByText("Empate")).toBeTruthy();

  press("Compartir resultado");
  await finishStorage();
  expect(shareAsync).toHaveBeenCalledWith(
    "file:///resultado.png",
    expect.objectContaining({ mimeType: "image/png" }),
  );

  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  jest.mocked(captureRef).mockRejectedValueOnce(new Error("sin memoria"));
  press("Compartir resultado");
  await finishStorage();
  expect(alert).toHaveBeenCalledWith(
    "No se pudo compartir",
    expect.any(String),
  );
  alert.mockRestore();

  press("Revancha");
  expect(getPathname()).toBe("/word-submission");
  await finishStorage();
  expect(screen.getByText("Jugador 1 de 4")).toBeTruthy();
  expect(screen.getByText("Ana")).toBeTruthy();
});

it("reparte al azar a jugadores apuntados en un solo equipo", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openApp();
  press("Jugar");
  ["Ana", "Beto", "Carla"].forEach((name) => addPlayer(0, name));
  press("Equipos al azar");
  expect(alert).toHaveBeenCalledWith("Faltan jugadores", expect.any(String));
  expect(screen.getByText("3 jugadores")).toBeTruthy();

  addPlayer(0, "Dani");
  press("Equipos al azar");
  expect(screen.getAllByText("2 jugadores")).toHaveLength(2);
  press("Comenzar partida");
  wait(1000);
  await finishStorage();
  expect(getPathname()).toBe("/word-submission");
  alert.mockRestore();
});

it("cede el turno al acabar el tiempo", async () => {
  await createMatch();
  submitAllWords();
  press("Listo");
  expect(screen.getByText("Ana")).toBeTruthy();

  startTurn();
  press("Correcto");
  wait(30000);

  expect(screen.getByText("Ana acertó 1 palabra en su turno.")).toBeTruthy();
  expect(screen.getByText("Carla")).toBeTruthy();
});

it("un doble toque solo cuenta un acierto", async () => {
  await createMatch();
  submitAllWords();
  press("Listo");
  startTurn();
  press("Correcto");
  wait(100);
  press("Correcto");
  expect(screen.getByText("Aciertos en la ronda: 1")).toBeTruthy();

  wait(400);
  press("Correcto");
  expect(screen.getByText("Aciertos en la ronda: 2")).toBeTruthy();
});

it("continúa una partida a medias después de cerrar la app", async () => {
  await createMatch();
  submitAllWords();
  press("Listo");
  startTurn();
  press("Correcto");
  wait(5000);
  leaveApp();
  await finishStorage();
  screen.unmount();

  await openApp();
  expect(screen.getByText("Ronda 1: Descripción · Turno de Ana")).toBeTruthy();
  press("Continuar");
  expect(getPathname()).toBe("/game");
  expect(screen.getByText("En pausa")).toBeTruthy();
  expect(screen.getByText("25s")).toBeTruthy();

  press("Continuar");
  wait(25100);
  expect(screen.getByText("Ana acertó 1 palabra en su turno.")).toBeTruthy();
});

it("continuar una partida no deshace los cambios hechos después", async () => {
  await createMatch();
  submitAllWords();
  press("Listo");
  press("Salir de la partida");
  // Sin confirmar la salida se vuelve a abrir la app, como si se cerrase.
  await finishStorage();
  screen.unmount();

  await openApp();
  press("Nueva partida");
  addPlayer(0, "Eva");
  act(() => router.push("/config"));
  fireEvent(screen.getByLabelText("Sonido"), "valueChange", false);
  press("Guardar y volver");
  await finishStorage();
  act(() => router.dismissTo("/"));
  await finishStorage();

  press("Continuar");
  jest.mocked(createAudioPlayer).mock.results.forEach(({ value }) => {
    value.play.mockClear();
  });
  startTurn();
  await finishStorage();
  jest.mocked(createAudioPlayer).mock.results.forEach(({ value }) => {
    expect(value.play).not.toHaveBeenCalled();
  });
  screen.unmount();

  await openApp();
  press("Nueva partida");
  expect(screen.getByText("Eva")).toBeTruthy();
});

it("recupera las palabras si la app se cierra mientras se escriben", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await createMatch();
  writeWords(["sol", "mar", "pez"]);
  press("Guardar y siguiente jugador");
  writeWords(["luna"]);
  await finishStorage();
  screen.unmount();

  await openApp();
  press("Jugar");
  press("Comenzar partida");
  wait(1000);
  await finishStorage();
  expect(alert.mock.calls[0][0]).toBe("Palabras recuperadas");
  expect(screen.getByText("Jugador 2 de 4")).toBeTruthy();
  expect(screen.queryByDisplayValue("luna")).toBeNull();
  press("Ya lo tiene");
  expect(screen.getByDisplayValue("luna")).toBeTruthy();

  const buttons = alert.mock.calls[0][2];
  act(() =>
    buttons?.find(({ text }) => text === "Empezar de cero")?.onPress?.(),
  );
  expect(screen.getByText("Jugador 1 de 4")).toBeTruthy();
  await finishStorage();
  expect(await AsyncStorage.getItem("querule.words.v1")).toBeNull();
  alert.mockRestore();
});

it("sugiere palabras, permite cambiarlas y recuerda las jugadas", async () => {
  await createMatch();
  const getWord = (n: number): string =>
    screen.getByPlaceholderText(`Escribe palabra ${n}`).props.value;
  const suggest = (n: number) =>
    fireEvent.press(screen.getByLabelText(`Sugerir palabra ${n}`));

  writeWords(["inventada"]);
  expect(screen.queryByLabelText("Sugerir palabra 1")).toBeNull();
  suggest(2);
  const first = getWord(2);
  expect(first).not.toBe("");
  suggest(2);
  expect(getWord(2)).not.toBe(first);
  suggest(3);
  const played = [getWord(2), getWord(3)];
  press("Guardar y siguiente jugador");

  for (let player = 1; player < 4; player += 1) {
    writeWords([1, 2, 3].map((n) => `palabra ${player}${n}`));
    press(player === 3 ? "Empezar partida" : "Guardar y siguiente jugador");
  }
  wait(1000);
  await finishStorage();
  const used = await AsyncStorage.getItem("querule.usedWords.v1");
  expect(JSON.parse(used ?? "[]")).toEqual(played.map(normalizeWord));
});

it("no admite dos jugadores con el mismo nombre", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openApp("/teams");
  addPlayer(0, "Inés");
  addPlayer(1, "ines ");
  expect(alert).toHaveBeenCalledWith("Nombre repetido", expect.any(String));
  expect(screen.getAllByText("1 jugador")).toHaveLength(1);
  alert.mockRestore();
});

it("no suena ni vibra si se desactiva en los ajustes", async () => {
  await openApp();
  act(() => router.push("/config"));
  fireEvent(screen.getByLabelText("Sonido"), "valueChange", false);
  fireEvent(screen.getByLabelText("Vibración"), "valueChange", false);
  press("Guardar y volver");
  ["Ana", "Beto"].forEach((name) => addPlayer(0, name));
  ["Carla", "Dani"].forEach((name) => addPlayer(1, name));
  press("Comenzar partida");
  wait(1000);
  await finishStorage();
  submitAllWords();
  jest.mocked(createAudioPlayer).mock.results.forEach(({ value }) => {
    value.play.mockClear();
  });
  jest.mocked(notificationAsync).mockClear();
  press("Listo");
  startTurn();
  press("Correcto");
  await finishStorage();

  jest.mocked(createAudioPlayer).mock.results.forEach(({ value }) => {
    expect(value.play).not.toHaveBeenCalled();
  });
  expect(notificationAsync).not.toHaveBeenCalled();
});

it("la pausa oculta la palabra y detiene el tiempo", async () => {
  await createMatch();
  submitAllWords();
  press("Listo");
  startTurn();
  wait(5000);

  fireEvent.press(screen.getByLabelText("Pausar"));
  expect(screen.queryByText(/^palabra \d+$/)).toBeNull();
  expect(screen.queryByText("Correcto")).toBeNull();
  wait(120000);
  expect(screen.getByText("25s")).toBeTruthy();

  press("Continuar");
  expect(screen.getByText(/^palabra \d+$/)).toBeTruthy();
  wait(25100);
  expect(screen.getByText("Ana acertó 0 palabras en su turno.")).toBeTruthy();
});

it("se pausa sola al dejar la aplicación o al intentar salir", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await createMatch();
  submitAllWords();
  press("Listo");
  startTurn();

  leaveApp();
  expect(screen.getByText("En pausa")).toBeTruthy();

  press("Continuar");
  act(() => router.back());
  expect(alert).toHaveBeenCalled();
  expect(screen.getByText("En pausa")).toBeTruthy();
  alert.mockRestore();
});

it("no acepta una palabra que ya escribió otro jugador", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await createMatch();
  writeWords(["sol", "mar", "árbol"]);
  press("Guardar y siguiente jugador");
  writeWords(["luna", "Arbol", "río"]);
  press("Guardar y siguiente jugador");

  expect(alert).toHaveBeenCalledWith(
    "Palabra repetida",
    expect.stringContaining("Arbol"),
  );
  expect(screen.getByText("Jugador 2 de 4")).toBeTruthy();
  alert.mockRestore();
});

it("pide confirmación antes de perder las palabras escritas", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await createMatch();
  writeWords(["sol"]);
  act(() => router.back());
  expect(getPathname()).toBe("/word-submission");

  const buttons = alert.mock.calls[0][2];
  act(() => buttons?.find(({ text }) => text === "Salir")?.onPress?.());
  wait(1000);
  expect(getPathname()).toBe("/teams");
  await finishStorage();
  expect(await AsyncStorage.getItem("querule.words.v1")).toBeNull();
  alert.mockRestore();
});

it("recuerda los jugadores al volver a abrir la app y permite borrarlos", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  const reopenApp = async () => {
    await finishStorage();
    screen.unmount();
    await openApp();
    press("Jugar");
  };

  await openApp();
  press("Jugar");
  addPlayer(0, "Ana");
  addPlayer(1, "Carla");

  await reopenApp();
  expect(screen.getByText("Ana")).toBeTruthy();
  expect(screen.getByText("Carla")).toBeTruthy();

  press("Borrar jugadores");
  const buttons = alert.mock.calls[0][2];
  act(() => buttons?.find(({ text }) => text === "Borrar")?.onPress?.());
  expect(screen.queryByText("Ana")).toBeNull();

  await reopenApp();
  expect(screen.queryByText("Ana")).toBeNull();
  alert.mockRestore();
});

it("mantiene los ajustes guardados en la pantalla de equipos", async () => {
  await openApp("/teams");
  act(() => router.push("/config"));
  press("Rápida");
  press("Personalizada");
  press("45s");
  press("Guardar y volver");

  expect(getPathname()).toBe("/teams");
  expect(screen.getByText("45s · 2 palabras · 1 pase · 3 rondas")).toBeTruthy();
});
