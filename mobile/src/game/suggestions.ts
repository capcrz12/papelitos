import { shuffle, type Random } from "./random";
import { WORD_BANK, type WordCategory } from "./wordBank";
import { normalizeWord } from "./words";

/**
 * Elige una palabra que no esté en `taken`. Evita las de `used`, jugadas en
 * otras partidas, mientras quede alguna nueva. Sortea antes la categoría para
 * que todas salgan por igual.
 */
export const suggestWord = (
  taken: string[],
  used: string[],
  random: Random = Math.random,
  bank: WordCategory[] = WORD_BANK,
): string | undefined => {
  const categories = shuffle(bank, random);
  const pick = (excluded: string[]): string | undefined => {
    const normalized = new Set(excluded.map(normalizeWord));
    for (const { words } of categories) {
      const free = words.filter((word) => !normalized.has(normalizeWord(word)));
      if (free.length > 0) return free[Math.floor(random() * free.length)];
    }
    return undefined;
  };

  return pick([...taken, ...used]) ?? pick(taken);
};

/**
 * Añade a `used` las palabras del banco que se han jugado. Al agotarlo vuelve a
 * empezar, recordando solo las de la última partida.
 */
export const addUsedWords = (
  used: string[],
  played: string[],
  bank: WordCategory[] = WORD_BANK,
): string[] => {
  const known = new Set(bank.flatMap(({ words }) => words.map(normalizeWord)));
  const keepKnown = (words: string[]) =>
    [...new Set(words.map(normalizeWord))].filter((word) => known.has(word));

  const all = keepKnown([...used, ...played]);
  return all.length < known.size ? all : keepKnown(played);
};
