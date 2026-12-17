import { useEffect, useRef, useState } from "react";

const TICK_MS = 100;

/**
 * Cuenta atrás que empieza al montar el componente. Se basa en la hora real,
 * así que no se retrasa aunque el dispositivo vaya lento.
 */
export function useTurnTimer(seconds: number, onExpire: () => void): number {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const deadline = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const remainingMs = Math.max(0, deadline - Date.now());
      setTimeLeft(Math.ceil(remainingMs / 1000));
      if (remainingMs === 0) {
        clearInterval(timer);
        onExpireRef.current();
      }
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [seconds]);

  return timeLeft;
}
