import AsyncStorage from "@react-native-async-storage/async-storage";
import { asRecord } from "./setupStorage";

const STORAGE_KEY = "querule.review.v1";

const FIRST_REQUEST_AT = 3;
const MATCHES_BETWEEN_REQUESTS = 10;

export interface ReviewProgress {
  /** Partidas terminadas en este dispositivo. */
  finishedMatches: number;
  /** Partidas terminadas a partir de las que toca pedir la valoración. */
  nextRequestAt: number;
}

const toCount = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : fallback;

export const parseReviewProgress = (json: string | null): ReviewProgress => {
  let saved: Record<string, unknown> = {};
  try {
    saved = asRecord(JSON.parse(json ?? "{}"));
  } catch {}
  return {
    finishedMatches: toCount(saved.finishedMatches, 0),
    nextRequestAt: toCount(saved.nextRequestAt, FIRST_REQUEST_AT),
  };
};

export const shouldRequestReview = ({
  finishedMatches,
  nextRequestAt,
}: ReviewProgress): boolean => finishedMatches >= nextRequestAt;

/** La tienda no dice si mostró la ventana, así que se reintenta más adelante. */
export const postponeReview = (progress: ReviewProgress): ReviewProgress => ({
  ...progress,
  nextRequestAt: progress.finishedMatches + MATCHES_BETWEEN_REQUESTS,
});

export const saveReviewProgress = async (
  progress: ReviewProgress,
): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {}
};

/** Suma una partida terminada. Si falla el almacenamiento, no se pide nada. */
export const countFinishedMatch = async (): Promise<ReviewProgress | null> => {
  try {
    const saved = parseReviewProgress(await AsyncStorage.getItem(STORAGE_KEY));
    const progress = { ...saved, finishedMatches: saved.finishedMatches + 1 };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return progress;
  } catch {
    return null;
  }
};
