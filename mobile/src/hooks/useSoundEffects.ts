import { useEffect, useMemo, useRef } from "react";
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";

const SOUND_ASSETS = {
  start: require("../../assets/sounds/start.mp3"),
  success: require("../../assets/sounds/success.mp3"),
  clock: require("../../assets/sounds/clock.mp3"),
  skip: require("../../assets/sounds/skip.mp3"),
  ends: require("../../assets/sounds/ends.mp3"),
};

export type SoundName = keyof typeof SOUND_ASSETS;

export interface SoundEffects {
  play: (name: SoundName) => Promise<void>;
  stopAll: () => void;
  /** Detiene lo que esté sonando para seguir después con `resumeAll`. */
  pauseAll: () => void;
  resumeAll: () => void;
}

/** Carga los sonidos del juego y los libera al salir de la pantalla. */
export function useSoundEffects(enabled: boolean): SoundEffects {
  const playersRef = useRef<Partial<Record<SoundName, AudioPlayer>>>({});
  const pausedRef = useRef(new Set<AudioPlayer>());

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
    playersRef.current = Object.fromEntries(
      Object.entries(SOUND_ASSETS).map(([name, asset]) => [
        name,
        createAudioPlayer(asset),
      ]),
    );

    return () => {
      const players = Object.values(playersRef.current);
      playersRef.current = {};
      players.forEach((player) => player.remove());
    };
  }, []);

  // Un fallo de audio nunca debe interrumpir el turno.
  return useMemo(
    () => ({
      play: async (name) => {
        if (!enabled) return;
        const player = playersRef.current[name];
        try {
          await player?.seekTo(0);
          player?.play();
        } catch {}
      },
      stopAll: () => {
        pausedRef.current.clear();
        Object.values(playersRef.current).forEach((player) => {
          try {
            player.pause();
            void player.seekTo(0).catch(() => {});
          } catch {}
        });
      },
      pauseAll: () => {
        Object.values(playersRef.current).forEach((player) => {
          try {
            if (!player.playing) return;
            player.pause();
            pausedRef.current.add(player);
          } catch {}
        });
      },
      resumeAll: () => {
        pausedRef.current.forEach((player) => {
          try {
            player.play();
          } catch {}
        });
        pausedRef.current.clear();
      },
    }),
    [enabled],
  );
}
