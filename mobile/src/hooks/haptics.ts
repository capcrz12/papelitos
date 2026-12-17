import * as Haptics from "expo-haptics";

// No todos los dispositivos vibran: un fallo aquí no debe afectar al turno.
const run = (effect: () => Promise<void>) => {
  effect().catch(() => {});
};

export const vibrate = {
  correct: () =>
    run(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    ),
  skip: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  timeout: () =>
    run(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
    ),
};
