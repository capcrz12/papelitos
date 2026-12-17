import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { ROUNDS } from "../game/rounds";
import { TEAMS } from "../game/teams";

const ANGLES = ["-7deg", "4deg", "-3deg", "6deg"];
const OFFSETS = [-26, 30, -12, 22];

/** Los papelitos de la portada: uno por ronda. */
export function PaperSlips() {
  return (
    <View style={styles.stack}>
      {ROUNDS.map(({ id, name }, index) => {
        const team = TEAMS[index];
        return (
          <MotiView
            key={id}
            from={{ opacity: 0, translateY: -60, rotate: "0deg" }}
            animate={{ opacity: 1, translateY: 0, rotate: ANGLES[index] }}
            transition={{ type: "spring", damping: 13, delay: index * 110 }}
            style={[
              styles.slip,
              { left: OFFSETS[index], borderLeftColor: team.dot },
            ]}
          >
            <Text style={[styles.text, { color: team.textColor }]}>{name}</Text>
          </MotiView>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: "center",
    gap: 2,
  },
  slip: {
    width: 230,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 4,
    borderLeftWidth: 6,
    shadowColor: "#7c2d12",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 9,
    elevation: 4,
  },
  text: {
    fontSize: 22,
    fontWeight: "800",
  },
});
