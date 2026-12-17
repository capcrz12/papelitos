import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { AnimatePresence, MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import type { Team } from "../../game/teams";
import { useTurnTimer } from "../../hooks/useTurnTimer";
import { Button } from "../Button";
import { getWordFontSize } from "./getWordFontSize";
import { TimeBar } from "./TimeBar";

const URGENT_SECONDS = 10;
/** Márgenes de la pantalla y de la tarjeta a ambos lados de la palabra. */
const WORD_HORIZONTAL_SPACE = 2 * (16 + 26);

interface ActiveTurnProps {
  word: string;
  playerName: string;
  team: Team;
  roundScore: number;
  seconds: number;
  /** Menor que `seconds` al continuar un turno guardado. */
  initialTimeLeft: number;
  skipsLeft: number | null;
  skipDisabled: boolean;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  onCorrect: () => void;
  onSkip: () => void;
  /** Se llama una vez por turno, cuando queda poco tiempo. */
  onUrgent: () => void;
  onTimeout: () => void;
  onTick: (timeLeft: number) => void;
}

export function ActiveTurn({
  word,
  playerName,
  team,
  roundScore,
  seconds,
  initialTimeLeft,
  skipsLeft,
  skipDisabled,
  paused,
  onPause,
  onResume,
  onCorrect,
  onSkip,
  onUrgent,
  onTimeout,
  onTick,
}: ActiveTurnProps) {
  const timeLeft = useTurnTimer(initialTimeLeft, paused, onTimeout);
  const { width } = useWindowDimensions();
  const fontSize = getWordFontSize(word, width - WORD_HORIZONTAL_SPACE);
  const isUrgent = timeLeft <= URGENT_SECONDS;

  const onUrgentRef = useRef(onUrgent);
  const urgentNotifiedRef = useRef(false);
  useEffect(() => {
    if (!isUrgent || paused || urgentNotifiedRef.current) return;
    urgentNotifiedRef.current = true;
    onUrgentRef.current();
  }, [isUrgent, paused]);

  useEffect(() => onTick(timeLeft), [onTick, timeLeft]);

  return (
    <View style={styles.screen}>
      <View style={styles.hud}>
        <View style={styles.identity}>
          <Text
            style={[styles.playerName, { color: team.textColor }]}
            numberOfLines={1}
          >
            {playerName}
          </Text>
          <Text style={styles.score}>Aciertos en la ronda: {roundScore}</Text>
        </View>
        {!paused && (
          <TouchableOpacity
            style={styles.pauseButton}
            onPress={onPause}
            accessibilityRole="button"
            accessibilityLabel="Pausar"
          >
            <Ionicons name="pause" size={26} color="#0f172a" />
          </TouchableOpacity>
        )}
      </View>

      <TimeBar
        timeLeft={timeLeft}
        seconds={seconds}
        color={team.dot}
        urgent={isUrgent}
        paused={paused}
      />

      {paused ? (
        <View style={styles.stage}>
          <View style={[styles.card, styles.pausedCard]}>
            <Text style={styles.pausedTitle}>En pausa</Text>
            <Text style={styles.pausedHint}>
              La palabra está oculta y el tiempo, parado.
            </Text>
            <Button title="Continuar" onPress={onResume} size="large" />
          </View>
        </View>
      ) : (
        <>
          <View style={styles.stage}>
            <AnimatePresence>
              <MotiView
                key={word}
                from={{ opacity: 0, scale: 0.9, translateY: 20 }}
                animate={{ opacity: 1, scale: 1, translateY: 0 }}
                exit={{ opacity: 0, scale: 0.9, translateY: -18 }}
                transition={{ type: "timing", duration: 240 }}
                style={styles.card}
              >
                <Text
                  style={[styles.word, { fontSize }]}
                  maxFontSizeMultiplier={1}
                >
                  {word}
                </Text>
              </MotiView>
            </AnimatePresence>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.action,
                styles.skip,
                skipDisabled && styles.disabled,
              ]}
              onPress={onSkip}
              disabled={skipDisabled}
            >
              <Text style={styles.skipText}>
                {skipsLeft === null ? "Pasar" : `Pasar (${skipsLeft})`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.action, styles.correct]}
              onPress={onCorrect}
            >
              <Text style={styles.correctText}>Correcto</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 16,
  },
  hud: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  identity: {
    flex: 1,
  },
  playerName: {
    fontSize: 26,
    fontWeight: "900",
  },
  score: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  pauseButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  stage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    minHeight: 280,
    borderRadius: 32,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 10,
  },
  word: {
    color: "#1f2937",
    fontWeight: "800",
    textAlign: "center",
  },
  pausedCard: {
    gap: 16,
  },
  pausedTitle: {
    color: "#0f172a",
    fontSize: 36,
    fontWeight: "900",
  },
  pausedHint: {
    color: "#4b5563",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 8,
  },
  action: {
    minHeight: 84,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  skip: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  skipText: {
    color: "#374151",
    fontWeight: "800",
    fontSize: 17,
  },
  correct: {
    flex: 2,
    backgroundColor: "#15803d",
  },
  correctText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 26,
  },
  disabled: {
    opacity: 0.45,
  },
});
