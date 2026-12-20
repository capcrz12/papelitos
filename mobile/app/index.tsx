import React, { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen, PaperSlips } from "../src/components";
import { getCurrentPlayer, getCurrentRoundId } from "../src/game/match";
import { getRound } from "../src/game/rounds";
import { useUpdatePrompt } from "../src/hooks/useUpdatePrompt";
import { useMatch } from "../src/state/MatchContext";
import { loadMatch, type SavedMatch } from "../src/state/matchStorage";

const describeMatch = ({ match }: SavedMatch): string => {
  const round = getRound(getCurrentRoundId(match));
  return `Ronda ${round.id}: ${round.name} · Turno de ${getCurrentPlayer(match)?.name}`;
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { resumeMatch } = useMatch();
  const [saved, setSaved] = useState<SavedMatch | null>(null);
  useUpdatePrompt();

  useFocusEffect(
    useCallback(() => {
      let isFocused = true;
      void loadMatch().then((match) => {
        if (isFocused) setSaved(match);
      });
      return () => {
        isFocused = false;
      };
    }, []),
  );

  const continueMatch = () => {
    if (!saved) return;
    resumeMatch(saved);
    router.push("/game");
  };

  return (
    <GradientScreen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View>
          <Text style={styles.title}>QueRule</Text>
          <Text style={styles.subtitle}>El juego de los papelitos</Text>
        </View>

        <PaperSlips />

        <View style={styles.actions}>
          {saved && (
            <View style={styles.saved}>
              <Text style={styles.savedText}>{describeMatch(saved)}</Text>
              <Button title="Continuar" onPress={continueMatch} size="large" />
            </View>
          )}
          <Button
            title={saved ? "Nueva partida" : "Jugar"}
            onPress={() => router.push("/teams")}
            variant={saved ? "secondary" : "primary"}
            size={saved ? "medium" : "large"}
          />
          <Button
            title="Cómo se juega"
            onPress={() => router.push("/how-to-play")}
            variant="secondary"
          />
        </View>
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 32,
    paddingHorizontal: 20,
  },
  title: {
    color: "#0f172a",
    fontSize: 60,
    fontWeight: "900",
    textAlign: "center",
  },
  subtitle: {
    color: "#374151",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  actions: {
    gap: 12,
  },
  saved: {
    gap: 8,
  },
  savedText: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
});
