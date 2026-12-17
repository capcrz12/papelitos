import { useCallback, useEffect, useRef } from "react";
import { Alert } from "react-native";
import { useNavigation } from "expo-router";

interface ConfirmExitOptions {
  enabled: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  /** Se llama al intentar salir, antes de mostrar el aviso. */
  onAttempt?: () => void;
  /** Se llama al confirmar la salida. */
  onExit?: () => void;
}

/**
 * Pide confirmación antes de abandonar la pantalla, sea con el botón atrás o
 * navegando. Devuelve una función que autoriza la siguiente salida sin avisar.
 */
export function useConfirmExit({
  enabled,
  title,
  message,
  cancelLabel,
  onAttempt,
  onExit,
}: ConfirmExitOptions) {
  const navigation = useNavigation();
  const allowedRef = useRef(false);

  useEffect(
    () =>
      navigation.addListener("beforeRemove", (event) => {
        if (!enabled || allowedRef.current) return;

        event.preventDefault();
        onAttempt?.();
        Alert.alert(title, message, [
          { text: cancelLabel, style: "cancel" },
          {
            text: "Salir",
            style: "destructive",
            onPress: () => {
              allowedRef.current = true;
              onExit?.();
              navigation.dispatch(event.data.action);
            },
          },
        ]);
      }),
    [navigation, enabled, title, message, cancelLabel, onAttempt, onExit],
  );

  return useCallback(() => {
    allowedRef.current = true;
  }, []);
}
