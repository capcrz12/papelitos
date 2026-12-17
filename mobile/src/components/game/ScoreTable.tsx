import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { getTeam } from "../../game/teams";
import type { TeamScores } from "../../game/types";

interface ScoreTableProps {
  teamIds: number[];
  columns: { title: string; scores: TeamScores }[];
}

/** Marcador por equipos con las columnas que se indiquen. */
export function ScoreTable({ teamIds, columns }: ScoreTableProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.row, styles.headerRow]}>
        <Text style={[styles.header, styles.teamColumn]}>Equipo</Text>
        {columns.map(({ title }) => (
          <Text key={title} style={styles.header}>
            {title}
          </Text>
        ))}
      </View>
      {teamIds.map((teamId, index) => {
        const team = getTeam(teamId);
        return (
          <View
            key={teamId}
            style={[styles.row, index > 0 && styles.separator]}
          >
            <View style={[styles.teamColumn, styles.team]}>
              <View style={[styles.dot, { backgroundColor: team.dot }]} />
              <Text style={styles.teamName}>{team.name}</Text>
            </View>
            {columns.map(({ title, scores }) => (
              <Text key={title} style={styles.value}>
                {scores[teamId] ?? 0}
              </Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
  },
  headerRow: {
    paddingVertical: 6,
  },
  separator: {
    borderTopWidth: 1,
    borderTopColor: "rgba(15, 23, 42, 0.08)",
  },
  header: {
    flex: 1,
    color: "#4b5563",
    fontWeight: "700",
    fontSize: 13,
    textAlign: "center",
  },
  teamColumn: {
    flex: 1.5,
    textAlign: "left",
  },
  team: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  teamName: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "800",
  },
  value: {
    flex: 1,
    color: "#111827",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 17,
    fontVariant: ["tabular-nums"],
  },
});
