import React from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { Team } from "../game/teams";

interface GradientScreenProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Tiñe el fondo con el color de un equipo. */
  team?: Team | null;
}

/** Fondo común a todas las pantallas. */
export function GradientScreen({ children, style, team }: GradientScreenProps) {
  return (
    <LinearGradient
      colors={
        team ? [team.tint, team.border] : ["#fff4d9", "#ffe4d6", "#f7f7ff"]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
