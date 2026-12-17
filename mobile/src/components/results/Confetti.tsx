import React, { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { MotiView } from "moti";
import { useReducedMotion } from "react-native-reanimated";
import { TEAMS } from "../../game/teams";

const PIECES = 36;

const createPieces = () =>
  Array.from({ length: PIECES }, (_, index) => ({
    color: TEAMS[index % TEAMS.length].dot,
    left: Math.random(),
    delay: Math.random() * 1200,
    duration: 2400 + Math.random() * 1800,
    drift: (Math.random() - 0.5) * 120,
    turns: 360 + Math.random() * 720,
    size: 8 + Math.random() * 6,
  }));

/** Una sola lluvia de confeti. No se muestra si se pide menos movimiento. */
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [pieces] = useState(createPieces);

  if (reducedMotion) return null;

  return (
    <View style={styles.layer}>
      {pieces.map((piece, index) => (
        <MotiView
          key={index}
          from={{ translateY: -40, translateX: 0, rotate: "0deg" }}
          animate={{
            translateY: height + 40,
            translateX: piece.drift,
            rotate: `${piece.turns}deg`,
          }}
          transition={{
            type: "timing",
            duration: piece.duration,
            delay: piece.delay,
          }}
          style={[
            styles.piece,
            {
              left: piece.left * width,
              width: piece.size,
              height: piece.size * 1.6,
              backgroundColor: piece.color,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    pointerEvents: "none",
  },
  piece: {
    position: "absolute",
    top: 0,
    borderRadius: 2,
  },
});
