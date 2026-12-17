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
import { Button } from "../Button";
import { useTurnTimer } from "../../hooks/useTurnTimer";
import { getWordFontSize } from "./getWordFontSize";

const URGENT_SECONDS = 10;
/** Márgenes de la pantalla y de la tarjeta a ambos lados de la palabra. */
const WORD_HORIZONTAL_SPACE = 2 * (16 + 26);

interface ActiveTurnProps {
  word: string;
  roundScore: number;
  seconds: number;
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
}

export function ActiveTurn({
  word,
  roundScore,
  seconds,
  skipsLeft,
  skipDisabled,
  paused,
  onPause,
  onResume,
  onCorrect,
  onSkip,
  onUrgent,
  onTimeout,
}: ActiveTurnProps) {
  const timeLeft = useTurnTimer(seconds, paused, onTimeout);
  const { width } = useWindowDimensions();
  const fontSize = getWordFontSize(word, width - WORD_HORIZONTAL_SPACE);
  const isUrgent = timeLeft <= URGENT_SECONDS;

  const onUrgentRef = useRef(onUrgent);
  useEffect(() => {
    if (isUrgent) onUrgentRef.current();
  }, [isUrgent]);

  return (
    <View style={styles.activeTurnScreen}>
      <View style={styles.activeHudRow}>
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 260 }}
          style={styles.activeScorePill}
        >
          <Text style={styles.activeScoreLabel}>Aciertos</Text>
          <Text style={styles.activeScoreValue}>{roundScore}</Text>
        </MotiView>

        <MotiView
          from={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: isUrgent ? 1.04 : 1 }}
          transition={{ type: "timing", duration: 220 }}
          style={[
            styles.activeTimerPill,
            isUrgent && styles.activeTimerPillUrgent,
          ]}
        >
          <Text style={styles.activeTimerLabel}>Tiempo</Text>
          <Text
            style={[
              styles.activeTimerValue,
              isUrgent && styles.activeTimerValueUrgent,
            ]}
          >
            {timeLeft}s
          </Text>
        </MotiView>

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

      {paused ? (
        <View style={styles.activeWordStage}>
          <View style={[styles.wordContent, styles.pausedCard]}>
            <Text style={styles.pausedTitle}>En pausa</Text>
            <Text style={styles.pausedHint}>
              La palabra está oculta y el tiempo, parado.
            </Text>
            <Button title="Continuar" onPress={onResume} size="large" />
          </View>
        </View>
      ) : (
        <>
          <View style={styles.activeWordStage}>
            <AnimatePresence>
              <MotiView
                key={word}
                from={{ opacity: 0, scale: 0.9, translateY: 20 }}
                animate={{ opacity: 1, scale: 1, translateY: 0 }}
                exit={{ opacity: 0, scale: 0.9, translateY: -18 }}
                transition={{ type: "timing", duration: 240 }}
                style={styles.wordContent}
              >
                <Text
                  style={[styles.wordText, { fontSize }]}
                  maxFontSizeMultiplier={1}
                >
                  {word}
                </Text>
              </MotiView>
            </AnimatePresence>
          </View>

          <View style={styles.activeActionsDock}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.skipButton,
                skipDisabled && styles.actionButtonDisabled,
              ]}
              onPress={onSkip}
              disabled={skipDisabled}
            >
              <Text style={styles.actionButtonText}>
                {skipsLeft === null ? "Pasar" : `Pasar (${skipsLeft})`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.correctButton]}
              onPress={onCorrect}
            >
              <Text style={styles.actionButtonText}>Correcto</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  activeTurnScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 28,
  },
  activeHudRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  activeScorePill: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.82)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  activeScoreLabel: {
    color: "#9a3412",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  activeScoreValue: {
    color: "#111827",
    fontSize: 34,
    fontWeight: "800",
  },
  activeTimerPill: {
    minWidth: 118,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255, 255, 255, 0.84)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  activeTimerPillUrgent: {
    backgroundColor: "rgba(239, 68, 68, 0.18)",
    borderColor: "rgba(254, 202, 202, 0.42)",
  },
  activeTimerLabel: {
    color: "#9a3412",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  activeTimerValue: {
    color: "#111827",
    fontSize: 34,
    fontWeight: "900",
  },
  activeTimerValueUrgent: {
    color: "#991b1b",
  },
  pauseButton: {
    width: 56,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.84)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    alignItems: "center",
    justifyContent: "center",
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
  activeWordStage: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  wordContent: {
    width: "100%",
    minHeight: 280,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    shadowColor: "#7c2d12",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 10,
  },
  wordText: {
    color: "#1f2937",
    fontWeight: "800",
    textAlign: "center",
  },
  activeActionsDock: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    paddingBottom: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 22,
    paddingVertical: 18,
    alignItems: "center",
  },
  actionButtonDisabled: {
    opacity: 0.45,
  },
  skipButton: {
    backgroundColor: "#ef4444",
  },
  correctButton: {
    backgroundColor: "#22c55e",
  },
  actionButtonText: {
    color: "white",
    fontWeight: "800",
    fontSize: 20,
  },
});
