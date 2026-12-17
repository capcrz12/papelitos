import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";

interface TimeBarProps {
  timeLeft: number;
  seconds: number;
  color: string;
  urgent: boolean;
  paused: boolean;
}

export function TimeBar({
  timeLeft,
  seconds,
  color,
  urgent,
  paused,
}: TimeBarProps) {
  // `timeLeft` cambia una vez por segundo: la barra avanza hacia el siguiente
  // valor durante ese segundo para que el movimiento sea continuo.
  const target = paused ? timeLeft : Math.max(0, timeLeft - 1);

  return (
    <View style={styles.row}>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel="Tiempo restante"
        accessibilityValue={{ min: 0, max: seconds, now: timeLeft }}
      >
        <MotiView
          from={{ width: `${(timeLeft / seconds) * 100}%` }}
          animate={{ width: `${(target / seconds) * 100}%` }}
          transition={{
            type: "timing",
            duration: paused ? 150 : 1000,
            easing: linear,
          }}
          style={[styles.fill, { backgroundColor: urgent ? "#dc2626" : color }]}
        />
      </View>
      <Text style={[styles.time, urgent && styles.timeUrgent]}>
        {timeLeft}s
      </Text>
    </View>
  );
}

const linear = (value: number) => {
  "worklet";
  return value;
};

const styles = StyleSheet.create({
  row: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  track: {
    flex: 1,
    height: 18,
    borderRadius: 9,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.85)",
  },
  fill: {
    height: "100%",
    borderRadius: 9,
  },
  time: {
    minWidth: 72,
    textAlign: "right",
    color: "#111827",
    fontSize: 34,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  timeUrgent: {
    color: "#b91c1c",
  },
});
