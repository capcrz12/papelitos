import { seededRandom } from "../random";
import { addUsedWords, suggestWord } from "../suggestions";
import { WORD_BANK } from "../wordBank";
import { findRepeatedWord, MAX_WORD_LENGTH } from "../words";

const bank = [
  { name: "A", words: ["Árbol", "sol"] },
  { name: "B", words: ["mar"] },
];

it("el banco tiene 1500 palabras válidas y sin repetir", () => {
  const words = WORD_BANK.flatMap((category) => category.words);
  expect(words).toHaveLength(1500);
  expect(findRepeatedWord(words, [])).toBeUndefined();
  expect(words.filter((word) => word.length > MAX_WORD_LENGTH)).toEqual([]);
});

it("no sugiere palabras que ya están en la partida", () => {
  for (let seed = 0; seed < 20; seed += 1) {
    expect(suggestWord(["arbol", "MAR"], [], seededRandom(seed), bank)).toBe(
      "sol",
    );
  }
  expect(suggestWord(["árbol", "sol", "mar"], [], Math.random, bank)).toBe(
    undefined,
  );
});

it("repite las de otras partidas solo si no queda ninguna nueva", () => {
  for (let seed = 0; seed < 20; seed += 1) {
    const random = seededRandom(seed);
    expect(suggestWord([], ["arbol", "mar"], random, bank)).toBe("sol");
    expect(suggestWord(["sol", "mar"], ["arbol"], random, bank)).toBe("Árbol");
  }
});

it("recuerda solo palabras del banco y vuelve a empezar al agotarlo", () => {
  expect(addUsedWords(["sol"], ["Árbol", "inventada"], bank)).toEqual([
    "sol",
    "arbol",
  ]);
  expect(addUsedWords(["sol", "arbol"], ["mar"], bank)).toEqual(["mar"]);
});
