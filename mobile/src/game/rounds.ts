export interface Round {
  id: number;
  name: string;
  /** Texto breve que se muestra al empezar la ronda. */
  instruction: string;
  /** Explicación de la portada. */
  description: string;
}

export const ROUNDS: Round[] = [
  {
    id: 1,
    name: "Descripción",
    instruction: "Describe la palabra sin decir ninguna parte de ella.",
    description:
      "Describe la palabra sin mencionar la propia palabra ni partes de ella.",
  },
  {
    id: 2,
    name: "Una palabra",
    instruction: "Solo puedes decir una palabra como pista.",
    description:
      "Solo puedes decir una única palabra para describirla, sin mencionar la propia palabra.",
  },
  {
    id: 3,
    name: "Mímica",
    instruction: "Sin hablar: solo mímica y gestos.",
    description:
      "Todo vale menos hablar: está prohibido hacer cualquier tipo de ruido.",
  },
  {
    id: 4,
    name: "Sonidos",
    instruction: "Sin gestos: usa solo sonidos.",
    description:
      "Haz sonidos de espaldas o con los ojos cerrados. No vale ningún gesto, apáñatelas como puedas.",
  },
];

export const getRound = (roundId: number): Round =>
  ROUNDS.find((round) => round.id === roundId) ?? ROUNDS[0];

/** Ids de las rondas activadas en los ajustes. Siempre hay al menos una. */
export const getEnabledRounds = (enabled: boolean[]): number[] => {
  const ids = ROUNDS.filter((_, index) => enabled[index]).map(({ id }) => id);
  return ids.length > 0 ? ids : [ROUNDS[0].id];
};
