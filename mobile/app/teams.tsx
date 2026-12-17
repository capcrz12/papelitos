import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  LayoutAnimation,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  FormScrollView,
  GradientScreen,
  Input,
  LoadingOverlay,
} from "../src/components";
import {
  getTeam,
  getTeamPlayers,
  getTeamsWithFewPlayers,
  MAX_TEAMS,
  MIN_PLAYERS_PER_TEAM,
  MIN_TEAMS,
} from "../src/game/teams";
import { formatRules } from "../src/game/settings";
import { normalizeWord } from "../src/game/words";
import { useMatch } from "../src/state/MatchContext";

const animateNextLayout = () =>
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

export default function TeamsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    setup,
    addPlayer,
    removePlayer,
    addTeam,
    removeTeam,
    shuffleTeams,
    clearPlayers,
  } = useMatch();
  const { players, teamIds, settings } = setup;

  const [draftNames, setDraftNames] = useState<Record<number, string>>({});
  const [isStartingMatch, setIsStartingMatch] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseTo = (toValue: number) =>
      Animated.timing(pulse, {
        toValue,
        duration: 900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const animation = Animated.loop(
      Animated.sequence([pulseTo(1.025), pulseTo(1)]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const setDraftName = (teamId: number, name: string) =>
    setDraftNames((previous) => ({ ...previous, [teamId]: name }));

  const handleAddTeam = () => {
    if (teamIds.length >= MAX_TEAMS) {
      Alert.alert(
        "Límite alcanzado",
        `Puedes jugar con hasta ${MAX_TEAMS} equipos.`,
      );
      return;
    }
    addTeam();
  };

  const handleRemoveTeam = (teamId: number) => {
    if (getTeamPlayers(players, teamId).length > 0) {
      Alert.alert(
        "Equipo con jugadores",
        "Quita primero los jugadores del equipo antes de eliminarlo.",
      );
      return;
    }
    removeTeam(teamId);
  };

  const handleShuffleTeams = () => {
    const required = teamIds.length * MIN_PLAYERS_PER_TEAM;
    if (players.length < required) {
      Alert.alert(
        "Faltan jugadores",
        `Para repartir ${teamIds.length} equipos necesitas al menos ${required} jugadores. Puedes añadirlos todos en el mismo equipo.`,
      );
      return;
    }

    animateNextLayout();
    shuffleTeams();
  };

  const submitPlayer = (teamId: number) => {
    const name = (draftNames[teamId] ?? "").trim();
    if (!name) {
      Alert.alert("Nombre requerido", "Escribe el nombre del jugador.");
      return;
    }

    const normalized = normalizeWord(name);
    if (players.some((player) => normalizeWord(player.name) === normalized)) {
      Alert.alert(
        "Nombre repetido",
        `Ya hay alguien que se llama ${name}. Añade un apellido o un apodo para distinguiros.`,
      );
      return;
    }

    animateNextLayout();
    addPlayer(name, teamId);
    setDraftName(teamId, "");
  };

  const handleRemovePlayer = (playerId: string) => {
    animateNextLayout();
    removePlayer(playerId);
  };

  const confirmClearPlayers = () =>
    Alert.alert(
      "Borrar jugadores",
      "Se borrarán los nombres, los equipos y la partida a medias que haya en este dispositivo.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          style: "destructive",
          onPress: () => {
            animateNextLayout();
            clearPlayers();
          },
        },
      ],
    );

  const startMatch = () => {
    const incompleteTeams = getTeamsWithFewPlayers(players, teamIds);
    if (incompleteTeams.length > 0) {
      const names = incompleteTeams.map((id) => getTeam(id).name).join(", ");
      Alert.alert(
        "Jugadores insuficientes por equipo",
        `Cada equipo necesita al menos ${MIN_PLAYERS_PER_TEAM} jugadores. Revisa: ${names}.`,
      );
      return;
    }

    setIsStartingMatch(true);
    setTimeout(() => {
      router.push("/word-submission");
      setIsStartingMatch(false);
    }, 450);
  };

  return (
    <GradientScreen>
      <KeyboardAvoidingView style={styles.keyboardArea} behavior="padding">
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <View>
            <Text style={styles.title}>Equipos</Text>
            <Text style={styles.subtitle}>
              Minimal, directo y sin pasos extra
            </Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push("/config")}
          >
            <Ionicons name="options-outline" size={18} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <FormScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
        >
          {teamIds.map((teamId) => {
            const team = getTeam(teamId);
            const teamPlayers = getTeamPlayers(players, teamId);

            return (
              <View
                key={teamId}
                style={[
                  styles.teamCard,
                  { backgroundColor: team.tint, borderColor: team.border },
                ]}
              >
                <View style={styles.teamHeader}>
                  <View style={styles.teamIdentity}>
                    <View
                      style={[styles.teamDot, { backgroundColor: team.dot }]}
                    />
                    <View style={styles.teamTitleWrap}>
                      <Text style={styles.teamTitle}>{team.name}</Text>
                      <Text style={styles.teamMeta}>
                        {teamPlayers.length}{" "}
                        {teamPlayers.length === 1 ? "jugador" : "jugadores"}
                      </Text>
                    </View>
                  </View>
                  {teamIds.length > MIN_TEAMS && (
                    <TouchableOpacity
                      style={styles.removeTeamButton}
                      onPress={() => handleRemoveTeam(teamId)}
                    >
                      <Text style={styles.removeTeamButtonText}>Quitar</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <Input
                  placeholder="Nombre del jugador"
                  value={draftNames[teamId] ?? ""}
                  onChangeText={(value) => setDraftName(teamId, value)}
                  onSubmitEditing={() => submitPlayer(teamId)}
                />

                <View style={styles.addPlayerRowCompact}>
                  <View style={styles.addPlayerInputWrap}>
                    <Text style={styles.addPlayerHint}>
                      Agregar jugador a {team.name}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.addPlayerButton}
                    onPress={() => submitPlayer(teamId)}
                  >
                    <Ionicons name="add" size={18} color="#ffffff" />
                  </TouchableOpacity>
                </View>

                <View style={styles.playerList}>
                  {teamPlayers.length === 0 ? (
                    <Text style={styles.emptyText}>Sin jugadores</Text>
                  ) : (
                    teamPlayers.map((player) => (
                      <View key={player.id} style={styles.playerChip}>
                        <Text style={styles.playerChipText}>{player.name}</Text>
                        <TouchableOpacity
                          onPress={() => handleRemovePlayer(player.id)}
                        >
                          <Ionicons name="close" size={16} color="#dc2626" />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            );
          })}

          <View style={styles.teamActions}>
            <TouchableOpacity style={styles.teamAction} onPress={handleAddTeam}>
              <Ionicons name="add" size={18} color="#0f172a" />
              <Text style={styles.teamActionText}>Agregar equipo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.teamAction}
              onPress={handleShuffleTeams}
            >
              <Ionicons name="shuffle" size={18} color="#0f172a" />
              <Text style={styles.teamActionText}>Equipos al azar</Text>
            </TouchableOpacity>
          </View>

          {players.length > 0 && (
            <TouchableOpacity
              style={styles.clearPlayers}
              onPress={confirmClearPlayers}
            >
              <Text style={styles.clearPlayersText}>Borrar jugadores</Text>
            </TouchableOpacity>
          )}
        </FormScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={styles.footerText}>{formatRules(settings)}</Text>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <Button
              title="Comenzar partida"
              onPress={startMatch}
              variant="primary"
              size="large"
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>

      <LoadingOverlay
        visible={isStartingMatch}
        title="Preparando ronda inicial..."
      />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: 4,
    color: "#64748b",
    fontWeight: "600",
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  keyboardArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  teamCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 10,
  },
  teamHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  teamIdentity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  teamDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  teamTitleWrap: {
    flex: 1,
  },
  teamTitle: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 20,
  },
  teamMeta: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 12,
  },
  removeTeamButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  removeTeamButtonText: {
    color: "#be123c",
    fontWeight: "700",
    fontSize: 12,
  },
  addPlayerRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  addPlayerInputWrap: {
    flex: 1,
  },
  addPlayerHint: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 13,
  },
  addPlayerButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
  },
  playerList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  emptyText: {
    color: "#64748b",
    fontStyle: "italic",
  },
  playerChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderWidth: 1,
    borderColor: "rgba(226,232,240,0.9)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 10,
  },
  playerChipText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  clearPlayers: {
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  clearPlayersText: {
    color: "#be123c",
    fontWeight: "700",
  },
  teamActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  teamAction: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "rgba(255,255,255,0.84)",
    paddingVertical: 14,
    alignItems: "center",
  },
  teamActionText: {
    color: "#0f172a",
    fontWeight: "800",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 8,
  },
  footerText: {
    color: "#475569",
    fontWeight: "600",
    textAlign: "center",
  },
});
