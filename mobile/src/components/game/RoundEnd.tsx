import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { MotiView } from "moti";
import {
  getCurrentRoundId,
  getRoundWinner,
  type MatchState,
} from "../../game/match";
import { getRound } from "../../game/rounds";
import { getTeam } from "../../game/teams";
import { Button } from "../Button";
import { ScoreTable } from "./ScoreTable";

interface RoundEndProps {
  match: MatchState;
  onNext: () => void;
}

/** Resultado de la ronda que acaba de terminar. */
export function RoundEnd({ match, onNext }: RoundEndProps) {
  const round = getRound(getCurrentRoundId(match));
  const winnerId = getRoundWinner(match.roundScores);
  const winner = winnerId === null ? null : getTeam(winnerId);
  const teamIds = [...match.setup.teamIds].sort(
    (a, b) => match.roundScores[b] - match.roundScores[a],
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.round}>
        Fin de la ronda {round.id}: {round.name}
      </Text>
      <MotiView
        from={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 14 }}
      >
        <Text style={[styles.winner, winner && { color: winner.textColor }]}>
          {winner ? `Gana ${winner.name}` : "Empate"}
        </Text>
      </MotiView>
      {!winner && <Text style={styles.hint}>Nadie se lleva esta ronda.</Text>}
      <ScoreTable
        teamIds={teamIds}
        columns={[
          { title: "Ronda", scores: match.roundScores },
          { title: "Total", scores: match.teamScores },
          { title: "Ganadas", scores: match.roundWins },
        ]}
      />
      <Button title="Siguiente ronda" onPress={onNext} size="large" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    gap: 20,
    paddingVertical: 16,
  },
  round: {
    color: "#374151",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  winner: {
    color: "#0f172a",
    fontSize: 46,
    fontWeight: "900",
    textAlign: "center",
  },
  hint: {
    color: "#4b5563",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
