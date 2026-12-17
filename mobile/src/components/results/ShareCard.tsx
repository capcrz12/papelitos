import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { getRanking, getWinners } from "../../game/results";
import { getTeam, getTeamPlayers } from "../../game/teams";
import type { MatchResult } from "../../game/types";

interface ShareCardProps {
  result: MatchResult;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** Imagen del resultado que se comparte. Proporción 4:5, salvo que no quepan los nombres. */
export function ShareCard({ result }: ShareCardProps) {
  const { players, teamIds, roundWins, teamScores } = result;
  const winners = getWinners(result, teamIds).teamIds;
  const winner = winners.length === 1 ? getTeam(winners[0]) : null;

  return (
    <LinearGradient colors={["#F26A4F", "#f9a05f"]} style={styles.card}>
      <Text style={styles.title} allowFontScaling={false}>
        {winner ? `¡Gana ${winner.name}!` : "¡Empate!"}
      </Text>

      <View style={styles.ranking}>
        {getRanking(result, teamIds).map(({ teamId, position }) => {
          const team = getTeam(teamId);
          const names = getTeamPlayers(players, teamId)
            .map(({ name }) => name)
            .join(", ");
          return (
            <View key={teamId} style={styles.team}>
              <View style={styles.row}>
                <Text
                  style={[styles.teamName, { color: team.textColor }]}
                  allowFontScaling={false}
                >
                  {position}. {team.name}
                </Text>
                <Text style={styles.score} allowFontScaling={false}>
                  {plural(roundWins[teamId] ?? 0, "ronda", "rondas")} ·{" "}
                  {plural(teamScores[teamId] ?? 0, "acierto", "aciertos")}
                </Text>
              </View>
              <Text
                style={styles.names}
                numberOfLines={3}
                allowFontScaling={false}
              >
                {names}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.brand}>
        <Image
          source={require("../../../assets/logo.png")}
          style={styles.logo}
          fadeDuration={0}
        />
        <View>
          <Text style={styles.appName} allowFontScaling={false}>
            QueRule
          </Text>
          <Text style={styles.tagline} allowFontScaling={false}>
            El juego de los papelitos
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 360,
    minHeight: 450,
    padding: 24,
    gap: 18,
    justifyContent: "space-between",
  },
  title: {
    color: "#ffffff",
    fontSize: 40,
    fontWeight: "900",
    textAlign: "center",
  },
  names: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "600",
  },
  ranking: {
    gap: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  team: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },
  teamName: {
    fontSize: 18,
    fontWeight: "900",
  },
  score: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "700",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 14,
  },
  appName: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "900",
  },
  tagline: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});
