import { getWordFontSize } from "../../components/game/getWordFontSize";
import { findRepeatedWord, normalizeWord } from "../words";

describe("normalizeWord", () => {
  it("ignora mayúsculas, tildes y espacios de más", () => {
    expect(normalizeWord("  El   CAMIÓN ")).toBe("el camion");
    expect(normalizeWord("pingüino")).toBe("pinguino");
  });

  it("distingue la ñ de la n", () => {
    expect(normalizeWord("Caña")).toBe("caña");
    expect(normalizeWord("caña")).not.toBe(normalizeWord("cana"));
  });
});

describe("findRepeatedWord", () => {
  it("detecta repetidas del mismo jugador", () => {
    expect(findRepeatedWord(["sol", "mar", "Sol"], [])).toBe("Sol");
  });

  it("detecta repetidas de otro jugador", () => {
    expect(findRepeatedWord(["árbol", "mar"], ["Arbol"])).toBe("árbol");
  });

  it("acepta palabras distintas", () => {
    expect(findRepeatedWord(["sol", "mar"], ["luna"])).toBeUndefined();
  });
});

describe("getWordFontSize", () => {
  it("mantiene el tamaño grande en palabras y frases normales", () => {
    expect(getWordFontSize("sol", 306)).toBe(42);
    expect(getWordFontSize("la vuelta al mundo", 306)).toBe(42);
  });

  it("reduce las palabras muy largas sin bajar del mínimo", () => {
    expect(getWordFontSize("electrodoméstico", 306)).toBeLessThan(42);
    expect(getWordFontSize("a".repeat(40), 306)).toBe(16);
  });
});
