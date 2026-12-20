import { Alert, Linking, Platform, type AlertButton } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { checkForUpdate, startUpdate } from "expo-in-app-updates";
import { resetUpdateCheck, useUpdatePrompt } from "../useUpdatePrompt";

const KEY = "querule.update.v1";
const DAY_MS = 24 * 60 * 60 * 1000;

const available = (overrides = {}) =>
  jest.mocked(checkForUpdate).mockResolvedValue({
    updateAvailable: true,
    storeVersion: "9",
    immediateAllowed: true,
    ...overrides,
  });

/** Abre la portada y espera a que termine la comprobación. */
const openHome = async () => {
  const { unmount } = renderHook(() => useUpdatePrompt());
  await act(async () => {});
  unmount();
};

const pressButton = async (text: string) => {
  const buttons = jest.mocked(Alert.alert).mock.calls.at(-1)?.[2] as
    | AlertButton[]
    | undefined;
  await act(async () => buttons?.find((b) => b.text === text)?.onPress?.());
};

beforeEach(async () => {
  await AsyncStorage.clear();
  resetUpdateCheck();
  jest.replaceProperty(Platform, "OS", "android");
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  jest.mocked(checkForUpdate).mockReset();
  jest.mocked(startUpdate).mockReset().mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

it("avisa cuando hay una versión nueva y actualiza al aceptar", async () => {
  available();
  await openHome();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  await pressButton("Actualizar");
  expect(startUpdate).toHaveBeenCalledWith(true);
  expect(Linking.openURL).not.toHaveBeenCalled();
});

it("no avisa si no hay versión nueva", async () => {
  jest.mocked(checkForUpdate).mockResolvedValue({
    updateAvailable: false,
    storeVersion: "",
  });
  await openHome();
  expect(Alert.alert).not.toHaveBeenCalled();
});

it("solo comprueba una vez cada vez que se abre la app", async () => {
  available();
  await openHome();
  await openHome();
  expect(checkForUpdate).toHaveBeenCalledTimes(1);
});

it("tras «Más tarde» no vuelve a avisar de esa versión en unos días", async () => {
  available();
  await openHome();
  await pressButton("Más tarde");

  resetUpdateCheck();
  await openHome();
  expect(Alert.alert).toHaveBeenCalledTimes(1);

  const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? "{}");
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify({ ...saved, postponedAt: saved.postponedAt - 3 * DAY_MS }),
  );
  resetUpdateCheck();
  await openHome();
  expect(Alert.alert).toHaveBeenCalledTimes(2);
});

it("avisa de una versión más nueva aunque se pospusiera la anterior", async () => {
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify({ postponedVersion: "9", postponedAt: Date.now() }),
  );
  available({ storeVersion: "10" });
  await openHome();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
});

it("abre la tienda si no se puede actualizar desde la app", async () => {
  available({ immediateAllowed: false });
  await openHome();
  await pressButton("Actualizar");
  expect(startUpdate).not.toHaveBeenCalled();
  expect(Linking.openURL).toHaveBeenCalledWith(
    "market://details?id=com.QueRule.app",
  );
});

it("retoma una actualización a medias sin preguntar", async () => {
  available({ updateInProgress: true });
  await openHome();
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(startUpdate).toHaveBeenCalledWith(true);
});

it("no hace nada fuera de Android ni si falla Google Play", async () => {
  jest.replaceProperty(Platform, "OS", "ios");
  await openHome();
  expect(checkForUpdate).not.toHaveBeenCalled();

  jest.replaceProperty(Platform, "OS", "android");
  resetUpdateCheck();
  jest.mocked(checkForUpdate).mockRejectedValue(new Error("sin Play"));
  await openHome();
  expect(Alert.alert).not.toHaveBeenCalled();
});
