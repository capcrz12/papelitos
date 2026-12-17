import React, { useCallback, useEffect, useReducer, useRef } from "react";
import { AppState, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen } from "../src/components";
import { ActiveTurn } from "../src/components/game/ActiveTurn";
import { Countdown } from "../src/components/game/Countdown";
import { RoundEnd } from "../src/components/game/RoundEnd";
import { RoundIntro } from "../src/components/game/RoundIntro";
import { TurnLobby } from "../src/components/game/TurnLobby";
import {
  canSkip,
  createMatch,
  getCurrentPlayer,
  getCurrentRoundId,
  getMatchResult,
  getRoundWinner,
  matchReducer,
} from "../src/game/match";
import { createSeed } from "../src/game/random";
import { getTeam } from "../src/game/teams";
import { vibrate } from "../src/hooks/haptics";
import { useConfirmExit } from "../src/hooks/useConfirmExit";
import { useSoundEffects } from "../src/hooks/useSoundEffects";
import { useTapGuard } from "../src/hooks/useTapGuard";
import { useMatch } from "../src/state/MatchContext";
import { clearMatch, saveMatch } from "../src/state/matchStorage";

const COUNTDOWN_SECONDS = 3;
const DOUBLE_TAP_MS = 350;

export default function GameScreen() {
  const { setup, words, resumedMatch } = useMatch();
  const { players } = resumedMatch?.match.setup ?? setup;
  const router = useRouter();

  if (players.length === 0 || words.length === 0) {
    return (
      <GradientScreen style={styles.centerFallback}>
        <Text style={styles.fallbackText}>
          Faltan datos para iniciar el juego.
        </Text>
        <Button
          title="Volver a configurar"
          onPress={() => router.dismissTo("/teams")}
          variant="primary"
          size="large"
        />
      </GradientScreen>
    );
  }

  return <Match />;
}

function Match() {
  const { setup, words, resumedMatch, setResult } = useMatch();
  const [match, dispatch] = useReducer(
    matchReducer,
    null,
    () =>
      resumedMatch?.match ?? createMatch({ setup, words, seed: createSeed() }),
  );
  const { timePerTurn, sound, vibration } = match.setup.settings;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sounds = useSoundEffects(sound);
  const haptics = vibration ? vibrate : null;
  const acceptTap = useTapGuard(DOUBLE_TAP_MS);
  useKeepAwake();
  const turnTimeLeftRef = useRef(resumedMatch?.turnTimeLeft ?? timePerTurn);

  const { phase } = match;
  const pause = useCallback(() => {
    if (phase === "countdown") sounds.stopAll();
    if (phase === "turn") sounds.pauseAll();
    dispatch({ type: "pause" });
  }, [phase, sounds]);

  const resume = () => {
    sounds.resumeAll();
    dispatch({ type: "resume" });
  };

  // Una llamada o salir de la app no deben gastar el tiempo del turno.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") pause();
    });
    return () => subscription.remove();
  }, [pause]);

  const allowExit = useConfirmExit({
    enabled: true,
    title: "Salir de la partida",
    message: "Queda guardada: podrás continuarla desde la portada.",
    cancelLabel: "Seguir jugando",
    onAttempt: pause,
  });

  useEffect(() => {
    if (match.phase !== "finished") {
      void saveMatch({ match, turnTimeLeft: turnTimeLeftRef.current });
      return;
    }

    void clearMatch();
    setResult(getMatchResult(match));
    allowExit();
    router.replace("/final-results");
  }, [match, setResult, allowExit, router]);

  const startTurn = useCallback(() => {
    turnTimeLeftRef.current = timePerTurn;
    dispatch({ type: "startTurn" });
  }, [timePerTurn]);

  const rememberTimeLeft = useCallback((timeLeft: number) => {
    turnTimeLeftRef.current = timeLeft;
  }, []);

  const prepareTurn = () => {
    void sounds.play("start");
    dispatch({ type: "prepareTurn" });
  };

  const markCorrect = () => {
    if (!acceptTap()) return;
    const isLastWord = match.queue.length === 1;
    if (isLastWord) sounds.stopAll();
    void sounds.play("success");
    haptics?.correct();
    dispatch({ type: "correct" });
  };

  const skip = () => {
    if (!acceptTap()) return;
    void sounds.play("skip");
    haptics?.skip();
    dispatch({ type: "skip" });
  };

  const handleTimeout = () => {
    sounds.stopAll();
    void sounds.play("ends");
    haptics?.timeout();
    dispatch({ type: "timeout" });
  };

  /** El fondo toma el color de quien juega o de quien ha ganado la ronda. */
  const getBackgroundTeam = () => {
    if (phase === "turn") return getTeam(match.currentTeamId);
    if (phase !== "roundEnd") return null;
    const winnerId = getRoundWinner(match.roundScores);
    return winnerId === null ? null : getTeam(winnerId);
  };

  const renderPhase = () => {
    switch (match.phase) {
      case "roundIntro":
        return (
          <RoundIntro
            roundId={getCurrentRoundId(match)}
            onClose={() => dispatch({ type: "closeRoundIntro" })}
          />
        );
      case "ready":
        return (
          <TurnLobby
            match={match}
            onStartTurn={prepareTurn}
            onExit={() => router.dismissTo("/")}
          />
        );
      case "countdown":
        return <Countdown seconds={COUNTDOWN_SECONDS} onFinish={startTurn} />;
      case "turn":
        return (
          <ActiveTurn
            word={match.queue[0]}
            playerName={getCurrentPlayer(match)?.name ?? ""}
            team={getTeam(match.currentTeamId)}
            roundScore={match.roundScores[match.currentTeamId]}
            seconds={timePerTurn}
            initialTimeLeft={turnTimeLeftRef.current}
            skipsLeft={match.skipsLeft}
            skipDisabled={!canSkip(match)}
            paused={match.paused}
            onPause={pause}
            onResume={resume}
            onCorrect={markCorrect}
            onSkip={skip}
            onUrgent={() => void sounds.play("clock")}
            onTimeout={handleTimeout}
            onTick={rememberTimeLeft}
          />
        );
      case "roundEnd":
        return (
          <RoundEnd
            match={match}
            onNext={() => dispatch({ type: "nextRound" })}
          />
        );
      case "finished":
        return null;
    }
  };

  return (
    <GradientScreen
      team={getBackgroundTeam()}
      style={[
        styles.container,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 },
      ]}
    >
      {renderPhase()}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  centerFallback: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 14,
  },
  fallbackText: {
    fontSize: 18,
    color: "#991b1b",
    fontWeight: "700",
    textAlign: "center",
  },
});
