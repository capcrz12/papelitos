import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { MotiView } from "moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen } from "../src/components";
import { getWinners, sortByScore } from "../src/game/results";
import { getRound } from "../src/game/rounds";
import { getTeam, getTeamPlayers } from "../src/game/teams";
import { useMatch } from "../src/state/MatchContext";

const teamName = (teamId: number) => getTeam(teamId).name;

export default function FinalResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setup, result } = useMatch();
  const { players, teamIds } = setup;

  if (!result) return <Redirect href="/" />;

  const winners = getWinners(result, teamIds);
  const winnerPlayers =
    winners.teamIds.length === 1
      ? getTeamPlayers(players, winners.teamIds[0])
      : [];

  return (
    <GradientScreen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <MotiView
          from={{ opacity: 0, translateY: 18, scale: 0.97 }}
          animate={{ opacity: 1, translateY: 0, scale: 1 }}
          transition={{ type: "timing", duration: 420 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroKicker}>Resultado final</Text>
          <Text style={styles.heroTitle}>
            {winners.teamIds.length === 1
              ? `${teamName(winners.teamIds[0])} gana`
              : "Empate"}
          </Text>
          <Text style={styles.heroSubtitle}>
            {winners.teamIds.length === 1
              ? `Rondas ganadas: ${result.roundWins[winners.teamIds[0]] ?? 0}${
                  winners.usedScoreTiebreak
                    ? " · Desempate por total de aciertos"
                    : ""
                }`
              : "Empate en rondas y en total de aciertos"}
          </Text>

          {winnerPlayers.length > 0 && (
            <View style={styles.winnerNamesRow}>
              {winnerPlayers.map((player, index) => (
                <MotiView
                  key={player.id}
                  from={{ opacity: 0, translateY: 8, scale: 0.95 }}
                  animate={{ opacity: 1, translateY: 0, scale: 1 }}
                  transition={{
                    type: "timing",
                    duration: 280,
                    delay: index * 110,
                  }}
                  style={styles.winnerNameChip}
                >
                  <Text style={styles.winnerNameText}>{player.name}</Text>
                </MotiView>
              ))}
            </View>
          )}
        </MotiView>

        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Estadisticas por equipo</Text>
          <View style={styles.teamRow}>
            {teamIds.map((teamId) => (
              <View key={`team-box-${teamId}`} style={styles.teamBox}>
                <Text style={styles.teamName}>{teamName(teamId)}</Text>
                <Text style={styles.teamMetric}>
                  Aciertos: {result.teamScores[teamId] ?? 0}
                </Text>
                <Text style={styles.teamMetric}>
                  Rondas: {result.roundWins[teamId] ?? 0}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {setup.settings.showIndividualStats && (
          <View style={styles.statsCard}>
            <Text style={styles.sectionTitle}>
              Aciertos por jugador y ronda
            </Text>
            {result.enabledRounds.map((roundId) => {
              const roundData = result.roundPlayerScores[roundId] ?? {};
              const roundTotals = teamIds.map((teamId) => {
                const total = getTeamPlayers(players, teamId).reduce(
                  (sum, player) => sum + (roundData[player.id] ?? 0),
                  0,
                );
                return `${teamName(teamId)}: ${total}`;
              });

              return (
                <View key={`round-${roundId}`} style={styles.roundCard}>
                  <Text style={styles.roundTitle}>
                    Ronda {roundId}: {getRound(roundId).name}
                  </Text>
                  <Text style={styles.roundTeamTotals}>
                    {roundTotals.join(" · ")}
                  </Text>

                  {players.map((player) => (
                    <View
                      key={`${roundId}-${player.id}`}
                      style={styles.playerRow}
                    >
                      <Text style={styles.playerLabel}>
                        {player.name} ({teamName(player.team)})
                      </Text>
                      <Text style={styles.playerValue}>
                        {roundData[player.id] ?? 0}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        )}

        {setup.settings.showIndividualStats && (
          <View style={styles.statsCard}>
            <Text style={styles.sectionTitle}>Total individual</Text>
            {sortByScore(players, result.playerScores).map((player) => (
              <View key={`total-${player.id}`} style={styles.playerRow}>
                <Text style={styles.playerLabel}>
                  {player.name} ({teamName(player.team)})
                </Text>
                <Text style={styles.playerValue}>
                  {result.playerScores[player.id] ?? 0}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Button
          title="Nueva partida"
          onPress={() => router.dismissTo("/teams")}
          variant="primary"
          size="large"
        />
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 14,
  },
  heroCard: {
    borderRadius: 26,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    paddingVertical: 22,
    paddingHorizontal: 16,
    gap: 8,
  },
  heroKicker: {
    color: "#c2410c",
    textAlign: "center",
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    fontSize: 12,
  },
  heroTitle: {
    color: "#0f172a",
    textAlign: "center",
    fontSize: 31,
    fontWeight: "900",
  },
  heroSubtitle: {
    color: "#374151",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
  },
  winnerNamesRow: {
    marginTop: 6,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  winnerNameChip: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "rgba(251, 191, 36, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(180, 83, 9, 0.26)",
  },
  winnerNameText: {
    color: "#92400e",
    fontWeight: "700",
  },
  statsCard: {
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    gap: 8,
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800",
  },
  teamRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  teamBox: {
    minWidth: "47%",
    borderRadius: 14,
    padding: 10,
    backgroundColor: "rgba(251, 191, 36, 0.12)",
    gap: 4,
  },
  teamName: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 14,
  },
  teamMetric: {
    color: "#78350f",
    fontWeight: "600",
  },
  roundCard: {
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: "rgba(255, 250, 245, 0.95)",
    gap: 6,
  },
  roundTitle: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 14,
  },
  roundTeamTotals: {
    color: "#c2410c",
    fontWeight: "700",
    fontSize: 12,
  },
  playerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 3,
  },
  playerLabel: {
    color: "#1e293b",
    fontWeight: "600",
    flexShrink: 1,
    paddingRight: 8,
  },
  playerValue: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 16,
  },
});
