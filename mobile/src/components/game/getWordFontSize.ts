const MAX_SIZE = 42;
const MIN_SIZE = 16;
/** Ancho medio de una letra en negrita respecto al tamaño de la fuente. */
const LETTER_WIDTH = 0.64;

/** Tamaño con el que el tramo más largo sin espacios cabe en una línea. */
export const getWordFontSize = (text: string, width: number): number => {
  const longest = Math.max(1, ...text.split(/\s+/).map((part) => part.length));
  const fitting = Math.floor(width / (longest * LETTER_WIDTH));
  return Math.max(MIN_SIZE, Math.min(MAX_SIZE, fitting));
};
