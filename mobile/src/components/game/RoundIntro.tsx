import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MotiView } from "moti";
import { getRound } from "../../game/rounds";

interface RoundIntroProps {
  roundId: number;
  onClose: () => void;
}

export function RoundIntro({ roundId, onClose }: RoundIntroProps) {
  const round = getRound(roundId);

  return (
    <View style={styles.roundIntroScreen}>
      <MotiView
        from={{ opacity: 0, translateY: 18, scale: 0.94 }}
        animate={{ opacity: 1, translateY: 0, scale: 1 }}
        transition={{ type: "timing", duration: 360 }}
        style={styles.roundIntroCard}
      >
        <Text style={styles.roundIntroKicker}>Comienza</Text>
        <Text style={styles.roundIntroTitle}>Ronda {round.id}</Text>
        <Text style={styles.roundIntroSubtitle}>{round.name}</Text>
        <Text style={styles.roundIntroHint}>{round.instruction}</Text>
        <TouchableOpacity style={styles.roundIntroButton} onPress={onClose}>
          <Text style={styles.roundIntroButtonText}>Listo</Text>
        </TouchableOpacity>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  roundIntroScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  roundIntroCard: {
    width: "100%",
    borderRadius: 30,
    paddingVertical: 34,
    paddingHorizontal: 24,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    alignItems: "center",
    shadowColor: "#7c2d12",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  roundIntroKicker: {
    color: "#c2410c",
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  roundIntroTitle: {
    color: "#0f172a",
    fontSize: 56,
    lineHeight: 62,
    fontWeight: "900",
    textAlign: "center",
  },
  roundIntroSubtitle: {
    marginTop: 8,
    color: "#374151",
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
  },
  roundIntroHint: {
    marginTop: 14,
    color: "#4b5563",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 25,
  },
  roundIntroButton: {
    marginTop: 28,
    paddingVertical: 14,
    paddingHorizontal: 32,
    backgroundColor: "#0f172a",
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#7c2d12",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  roundIntroButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
