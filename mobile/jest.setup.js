// Moti anima en el hilo nativo: en las pruebas basta con una vista normal.
jest.mock("moti", () => {
  const { View } = require("react-native");
  return { MotiView: View, AnimatePresence: ({ children }) => children };
});

jest.mock("expo-audio", () => ({
  setAudioModeAsync: jest.fn(async () => {}),
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
    seekTo: jest.fn(async () => {}),
  })),
}));

// Los iconos cargan su fuente de forma asíncrona.
jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-haptics", () => ({
  ...jest.requireActual("expo-haptics"),
  impactAsync: jest.fn(async () => {}),
  notificationAsync: jest.fn(async () => {}),
}));

jest.mock("expo-store-review", () => ({
  isAvailableAsync: jest.fn(async () => true),
  requestReview: jest.fn(async () => {}),
}));
jest.mock("expo-in-app-updates", () => ({
  checkForUpdate: jest.fn(async () => ({ updateAvailable: false })),
  startUpdate: jest.fn(async () => true),
}));
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn(async () => {}) }));
jest.mock("react-native-view-shot", () => ({
  captureRef: jest.fn(async () => "file:///resultado.png"),
}));

// El confeti es decorativo y depende del hilo nativo de animaciones.
jest.mock("./src/components/results/Confetti", () => ({
  Confetti: () => null,
}));
