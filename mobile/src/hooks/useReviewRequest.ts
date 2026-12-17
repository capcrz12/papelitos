import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as StoreReview from "expo-store-review";
import {
  countFinishedMatch,
  postponeReview,
  saveReviewProgress,
  shouldRequestReview,
  type ReviewProgress,
} from "../state/reviewStorage";

/** Deja ver antes el podio y el confeti. */
const REQUEST_DELAY_MS = 4000;

const requestReview = async (progress: ReviewProgress) => {
  try {
    if (AppState.currentState === "background") return;
    if (!(await StoreReview.isAvailableAsync())) return;
    await saveReviewProgress(postponeReview(progress));
    await StoreReview.requestReview();
  } catch {
    // La valoración es opcional: un fallo no debe molestar a quien juega.
  }
};

/**
 * Cuenta la partida terminada y, cuando toca, pide la valoración con la ventana
 * de la tienda. Devuelve una función que cancela la petición; también se
 * cancela al salir de la pantalla, y entonces se pide tras la próxima partida.
 */
export function useReviewRequest(isMatchFinished: boolean): () => void {
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!isMatchFinished) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    cancelledRef.current = false;
    void countFinishedMatch().then((progress) => {
      if (!progress || !shouldRequestReview(progress)) return;
      timer = setTimeout(() => {
        if (!cancelledRef.current) void requestReview(progress);
      }, REQUEST_DELAY_MS);
      if (cancelledRef.current) clearTimeout(timer);
    });

    return () => {
      cancelledRef.current = true;
      clearTimeout(timer);
    };
  }, [isMatchFinished]);

  return useCallback(() => {
    cancelledRef.current = true;
  }, []);
}
