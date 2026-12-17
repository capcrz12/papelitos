module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  // La partida completa supera los 5 s por defecto cuando el servidor de CI va lento.
  testTimeout: 20000,
};
