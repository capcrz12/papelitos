import { useEffect, useRef, useState } from "react";

const TICK_MS = 100;

/**
 * Cuenta atrás que empieza al montar el componente. Se basa en la hora real,
 * así que no se retrasa aunque el dispositivo vaya lento. En pausa conserva el
 * tiempo restante.
 */
export function useTurnTimer(
  seconds: number,
  paused: boolean,
  onExpire: () => void,
): number {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const remainingMsRef = useRef(seconds * 1000);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (paused) return;

    const deadline = Date.now() + remainingMsRef.current;
    const getRemaining = () => Math.max(0, deadline - Date.now());
    const timer = setInterval(() => {
      const remainingMs = getRemaining();
      setTimeLeft(Math.ceil(remainingMs / 1000));
      if (remainingMs === 0) {
        clearInterval(timer);
        onExpireRef.current();
      }
    }, TICK_MS);

    return () => {
      clearInterval(timer);
      remainingMsRef.current = getRemaining();
    };
  }, [paused]);

  return timeLeft;
}
