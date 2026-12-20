import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen } from "../src/components";
import { Confetti } from "../src/components/results/Confetti";
import { Podium } from "../src/components/results/Podium";
import { ShareResult } from "../src/components/results/ShareResult";
import { getRanking, getWinners, sortByScore } from "../src/game/results";
import { getRound } from "../src/game/rounds";
import {
  getTeam,
  getTeamPlayers,
  getTeamsWithFewPlayers,
} from "../src/game/teams";
import { useReviewRequest } from "../src/hooks/useReviewRequest";
import { useMatch } from "../src/state/MatchContext";

const teamName = (teamId: number) => getTeam(teamId).name;

export default function FinalResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setup, result } = useMatch();
  const cancelReview = useReviewRequest(result !== null);

  if (!result) return <Redirect href="/" />;

  const { players, teamIds } = result;

  // Los equipos pueden haber cambiado mientras la partida estaba a medias.
  const startRematch = () => {
    const isReady =
      getTeamsWithFewPlayers(setup.players, setup.teamIds).length === 0;
    if (isReady) router.replace("/word-submission");
    else router.dismissTo("/teams");
  };

  const winners = getWinners(result, teamIds);
  const winner =
    winners.teamIds.length === 1 ? getTeam(winners.teamIds[0]) : null;
  const winnerPlayers = winner ? getTeamPlayers(players, winner.id) : [];

  return (
    <GradientScreen team={winner}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View>
          <Text style={styles.heroKicker}>Resultado final</Text>
          <Text
            style={[styles.heroTitle, winner && { color: winner.textColor }]}
          >
            {winner ? `¡Gana ${winner.name}!` : "Empate"}
          </Text>
          {winners.usedScoreTiebreak && (
            <Text style={styles.heroSubtitle}>
              Desempate por total de aciertos
            </Text>
          )}
          {winnerPlayers.length > 0 && (
            <Text style={styles.winnerNames}>
              {winnerPlayers.map(({ name }) => name).join(", ")}
            </Text>
          )}
        </View>

        <Podium ranking={getRanking(result, teamIds)} result={result} />

        <View style={styles.actions}>
          <Button title="Revancha" onPress={startRematch} size="large" />
          <ShareResult result={result} onShare={cancelReview} />
          <Button
            title="Cambiar equipos"
            onPress={() => router.dismissTo("/teams")}
            variant="secondary"
          />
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
      </ScrollView>
      <Confetti />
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
  heroKicker: {
    color: "#374151",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 18,
  },
  heroTitle: {
    color: "#0f172a",
    textAlign: "center",
    fontSize: 44,
    fontWeight: "900",
  },
  heroSubtitle: {
    color: "#374151",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
  },
  winnerNames: {
    marginTop: 4,
    color: "#111827",
    textAlign: "center",
    fontWeight: "800",
    fontSize: 18,
  },
  actions: {
    gap: 10,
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
