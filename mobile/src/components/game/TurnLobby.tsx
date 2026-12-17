import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MotiView } from "moti";
import {
  formatSummary,
  getCurrentPlayer,
  getCurrentRoundId,
  type MatchState,
} from "../../game/match";
import { sortByScore } from "../../game/results";
import { getRound } from "../../game/rounds";
import { getTeam } from "../../game/teams";
import { Button } from "../Button";

interface TurnLobbyProps {
  match: MatchState;
  onStartTurn: () => void;
  onExit: () => void;
}

/** Pantalla entre turnos: marcador y a quién le toca. */
export function TurnLobby({ match, onStartTurn, onExit }: TurnLobbyProps) {
  const { setup, teamScores, roundWins, playerScores, summary } = match;
  const round = getRound(getCurrentRoundId(match));
  const player = getCurrentPlayer(match);
  const currentTeam = getTeam(match.currentTeamId);

  return (
    <>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>Partida en curso</Text>
          <Text style={styles.roundText}>
            Ronda {round.id}: {round.name}
          </Text>
        </View>
        <View style={styles.timerBadge}>
          <Text style={styles.timerBadgeLabel}>Tiempo</Text>
          <Text style={styles.timerText}>{setup.settings.timePerTurn}s</Text>
        </View>
      </View>

      <View style={styles.scoreboardCard}>
        <View style={styles.scoreTableHeaderRow}>
          <Text
            style={[styles.scoreTableHeaderText, styles.scoreTableTeamColumn]}
          >
            Equipo
          </Text>
          <Text style={styles.scoreTableHeaderText}>Aciertos</Text>
          <Text style={styles.scoreTableHeaderText}>Rondas</Text>
        </View>
        {setup.teamIds.map((teamId) => (
          <View key={teamId} style={styles.scoreTableRow}>
            <Text
              style={[styles.scoreTableTeamText, styles.scoreTableTeamColumn]}
            >
              {getTeam(teamId).name}
            </Text>
            <Text style={styles.scoreTableValueText}>{teamScores[teamId]}</Text>
            <Text style={styles.scoreTableValueText}>{roundWins[teamId]}</Text>
          </View>
        ))}
      </View>

      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 320 }}
        style={styles.turnCard}
      >
        <Text style={styles.turnLabel}>Siguiente turno</Text>
        <Text style={[styles.playerName, { color: currentTeam.textColor }]}>
          {player?.name}
        </Text>
        <Text style={styles.teamLabel}>{currentTeam.name}</Text>
        <Button
          title="Iniciar turno"
          onPress={onStartTurn}
          variant="primary"
          size="large"
        />
      </MotiView>

      {summary && (
        <Text style={styles.turnSummary}>{formatSummary(summary)}</Text>
      )}

      {setup.settings.showIndividualStats && (
        <ScrollView style={styles.playerScoresContainer}>
          <Text style={styles.playerScoresTitle}>Puntuación individual</Text>
          {sortByScore(setup.players, playerScores).map(
            ({ id, name, team }) => (
              <View key={id} style={styles.playerScoreRow}>
                <Text style={styles.playerScoreLine}>
                  {name} ({getTeam(team).name})
                </Text>
                <Text style={styles.playerScoreValue}>
                  {playerScores[id] ?? 0}
                </Text>
              </View>
            ),
          )}
        </ScrollView>
      )}

      <View style={styles.footer}>
        <TouchableOpacity onPress={onExit}>
          <Text style={styles.exitText}>Salir de la partida</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  kicker: {
    color: "#9a3412",
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    fontSize: 12,
  },
  roundText: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 24,
    flex: 1,
    paddingRight: 10,
  },
  timerBadge: {
    minWidth: 86,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 255, 255, 0.76)",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  timerBadgeLabel: {
    color: "#9a3412",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  timerText: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 24,
    textAlign: "center",
  },
  scoreboardCard: {
    marginTop: 18,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.78)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  scoreTableHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(154, 52, 18, 0.18)",
  },
  scoreTableHeaderText: {
    color: "#9a3412",
    fontWeight: "800",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    flex: 0.8,
    textAlign: "center",
  },
  scoreTableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(154, 52, 18, 0.1)",
  },
  scoreTableTeamColumn: {
    flex: 1.8,
    textAlign: "left",
  },
  scoreTableTeamText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    paddingRight: 8,
  },
  scoreTableValueText: {
    color: "#111827",
    flex: 0.8,
    textAlign: "center",
    fontWeight: "700",
    fontSize: 15,
  },
  turnCard: {
    marginTop: 18,
    backgroundColor: "rgba(255, 255, 255, 0.82)",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  turnLabel: {
    color: "#9a3412",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  playerName: {
    color: "#111827",
    fontSize: 36,
    fontWeight: "800",
    textAlign: "center",
  },
  teamLabel: {
    color: "#374151",
    marginBottom: 12,
    fontWeight: "700",
  },
  turnSummary: {
    marginTop: 14,
    color: "#374151",
    textAlign: "center",
    fontWeight: "700",
    backgroundColor: "rgba(255, 255, 255, 0.82)",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  playerScoresContainer: {
    marginTop: 16,
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.82)",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  playerScoresTitle: {
    color: "#111827",
    fontWeight: "800",
    marginBottom: 10,
    fontSize: 16,
  },
  playerScoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(154, 52, 18, 0.14)",
  },
  playerScoreLine: {
    color: "#1f2937",
    fontWeight: "600",
  },
  playerScoreValue: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 18,
  },
  footer: {
    marginTop: 14,
    alignItems: "center",
  },
  exitText: {
    color: "#9a3412",
    fontWeight: "700",
  },
});
