export const MAX_WORD_LENGTH = 40;

/**
 * Forma común para comparar palabras: ignora mayúsculas, tildes y espacios de
 * más. Conserva la ñ, porque "caña" y "cana" son palabras distintas.
 */
export const normalizeWord = (word: string): string =>
  word
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/(?!ñ)(.)[̀-ͯ]+/gu, "$1")
    .normalize("NFC");

/** Primera palabra de `words` que se repite entre ellas o ya está en `used`. */
export const findRepeatedWord = (
  words: string[],
  used: string[],
): string | undefined => {
  const seen = new Set(used.map(normalizeWord));
  return words.find((word) => {
    const normalized = normalizeWord(word);
    if (seen.has(normalized)) return true;
    seen.add(normalized);
    return false;
  });
};
