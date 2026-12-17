import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";

interface CountdownProps {
  seconds: number;
  onFinish: () => void;
}

/** Cuenta atrás previa al turno. */
export function Countdown({ seconds, onFinish }: CountdownProps) {
  const [value, setValue] = useState(seconds);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value > 1) {
        setValue(value - 1);
      } else {
        onFinish();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [value, onFinish]);

  return (
    <View style={styles.countdownScreen}>
      <Text style={styles.countdownLabel}>Empieza en</Text>
      <MotiView
        key={value}
        from={{ opacity: 0.15, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "timing", duration: 280 }}
        style={styles.countdownBadge}
      >
        <Text style={styles.countdownValue}>{value}</Text>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  countdownScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  countdownLabel: {
    color: "#9a3412",
    fontWeight: "800",
    letterSpacing: 0.8,
    fontSize: 16,
    textTransform: "uppercase",
  },
  countdownBadge: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    shadowColor: "#7c2d12",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 12,
  },
  countdownValue: {
    color: "#0f172a",
    fontSize: 120,
    lineHeight: 126,
    fontWeight: "900",
  },
});
