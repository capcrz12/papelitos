import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import type { RankedTeam } from "../../game/results";
import { getTeam } from "../../game/teams";
import type { MatchResult } from "../../game/types";

const STEP_HEIGHTS: Record<number, number> = { 1: 150, 2: 110, 3: 78 };

interface PodiumProps {
  ranking: RankedTeam[];
  result: MatchResult;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export function Podium({ ranking, result }: PodiumProps) {
  const [first, second, third, ...rest] = ranking;
  const steps = [second, first, third].filter(Boolean);

  const describe = (teamId: number) =>
    [
      plural(result.roundWins[teamId] ?? 0, "ronda", "rondas"),
      plural(result.teamScores[teamId] ?? 0, "acierto", "aciertos"),
    ] as const;

  return (
    <View style={styles.container}>
      <View style={styles.steps}>
        {steps.map(({ teamId, position }) => {
          const team = getTeam(teamId);
          const [rounds, words] = describe(teamId);
          return (
            <View key={teamId} style={styles.column}>
              <Text style={[styles.name, { color: team.textColor }]}>
                {team.name}
              </Text>
              <Text style={styles.detail}>{rounds}</Text>
              <Text style={styles.detail}>{words}</Text>
              <MotiView
                from={{ height: 0 }}
                animate={{ height: STEP_HEIGHTS[position] }}
                transition={{
                  type: "timing",
                  duration: 500,
                  delay: (3 - position) * 250,
                }}
                style={[styles.step, { backgroundColor: team.textColor }]}
              >
                <Text style={styles.position}>{position}</Text>
              </MotiView>
            </View>
          );
        })}
      </View>
      {rest.map(({ teamId, position }) => (
        <View key={teamId} style={styles.restRow}>
          <Text style={styles.restName}>
            {position}. {getTeam(teamId).name}
          </Text>
          <Text style={styles.detail}>{describe(teamId).join(" · ")}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  steps: {
    minHeight: 226,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 8,
  },
  column: {
    flex: 1,
    maxWidth: 130,
    alignItems: "center",
  },
  name: {
    fontSize: 18,
    fontWeight: "900",
  },
  detail: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "600",
  },
  step: {
    marginTop: 8,
    width: "100%",
    overflow: "hidden",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  position: {
    color: "#ffffff",
    fontSize: 40,
    fontWeight: "900",
  },
  restRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
  },
  restName: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "800",
  },
});
