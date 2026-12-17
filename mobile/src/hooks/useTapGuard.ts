import { useCallback, useRef } from "react";

/**
 * Devuelve una función que indica si se acepta una pulsación. Descarta las que
 * llegan justo después de otra, que suelen ser dobles toques sin querer.
 */
export function useTapGuard(intervalMs: number): () => boolean {
  const lastTapRef = useRef(-Infinity);

  return useCallback(() => {
    const now = Date.now();
    if (now - lastTapRef.current < intervalMs) return false;
    lastTapRef.current = now;
    return true;
  }, [intervalMs]);
}
