import { useEffect } from "react";
import { Alert, Linking, Platform } from "react-native";
import * as InAppUpdates from "expo-in-app-updates";
import {
  loadUpdatePromptState,
  postponeUpdate,
  shouldPromptUpdate,
} from "../state/updateStorage";

const STORE_URL = "market://details?id=com.QueRule.app";

/** Solo se comprueba una vez cada vez que se abre la app. */
let checkedThisSession = false;

/** Para las pruebas. */
export const resetUpdateCheck = () => {
  checkedThisSession = false;
};

/**
 * La actualización inmediata abre la pantalla de Google Play y reinicia la app
 * al acabar. Si no se puede, se abre la ficha de la tienda.
 */
const startUpdate = async (immediateAllowed: boolean) => {
  try {
    if (immediateAllowed && (await InAppUpdates.startUpdate(true))) return;
  } catch {}
  try {
    await Linking.openURL(STORE_URL);
  } catch {}
};

const checkForUpdate = async () => {
  try {
    const info = await InAppUpdates.checkForUpdate();
    if (!info.updateAvailable) return;

    // Una actualización a medias se retoma sin preguntar otra vez.
    if (info.updateInProgress) {
      await InAppUpdates.startUpdate(true);
      return;
    }

    const now = Date.now();
    const state = await loadUpdatePromptState();
    if (!shouldPromptUpdate(info.storeVersion, state, now)) return;

    Alert.alert(
      "Nueva versión disponible",
      "Hay una versión nueva de QueRule con mejoras. ¿Quieres actualizar ahora?",
      [
        {
          text: "Más tarde",
          style: "cancel",
          onPress: () => void postponeUpdate(info.storeVersion, now),
        },
        {
          text: "Actualizar",
          onPress: () => void startUpdate(info.immediateAllowed === true),
        },
      ],
      {
        cancelable: true,
        onDismiss: () => void postponeUpdate(info.storeVersion, now),
      },
    );
  } catch {
    // Sin Google Play (o instalada fuera de la tienda) no hay nada que avisar.
  }
};

/**
 * Avisa en la portada cuando Google Play tiene una versión más nueva. Se usa
 * solo en la portada para no cortar nunca una partida.
 */
export function useUpdatePrompt(): void {
  useEffect(() => {
    if (Platform.OS !== "android" || checkedThisSession) return;
    checkedThisSession = true;
    void checkForUpdate();
  }, []);
}
