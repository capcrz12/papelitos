import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  GradientScreen,
  OptionGroup,
  ScreenHeader,
} from "../src/components";
import { ROUNDS } from "../src/game/rounds";
import {
  SKIP_OPTIONS,
  TIME_OPTIONS,
  WORDS_OPTIONS,
} from "../src/game/settings";
import type { MatchSettings } from "../src/game/types";
import { useMatch } from "../src/state/MatchContext";

const formatSkips = (value: number | null) =>
  value === null ? "Ilimitado" : String(value);

export default function ConfigScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setup, saveSettings } = useMatch();
  const [settings, setSettings] = useState(setup.settings);

  const update = (changes: Partial<MatchSettings>) =>
    setSettings((previous) => ({ ...previous, ...changes }));

  const toggleRound = (index: number) =>
    update({
      rounds: settings.rounds.map((enabled, i) =>
        i === index ? !enabled : enabled,
      ),
    });

  const saveConfig = () => {
    if (!settings.rounds.some(Boolean)) {
      Alert.alert("Configuración incompleta", "Activa al menos una ronda.");
      return;
    }

    saveSettings(settings);
    router.dismissTo("/teams");
  };

  return (
    <GradientScreen>
      <ScreenHeader title="Configurar partida" subtitle="Ajustes rápidos" />

      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tiempo por turno</Text>
          <OptionGroup
            options={TIME_OPTIONS}
            value={settings.timePerTurn}
            onChange={(timePerTurn) => update({ timePerTurn })}
            formatOption={(value) => `${value}s`}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Palabras por jugador</Text>
          <OptionGroup
            options={WORDS_OPTIONS}
            value={settings.wordsPerPlayer}
            onChange={(wordsPerPlayer) => update({ wordsPerPlayer })}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pases por turno</Text>
          <OptionGroup
            options={SKIP_OPTIONS}
            value={settings.skipsPerTurn}
            onChange={(skipsPerTurn) => update({ skipsPerTurn })}
            formatOption={formatSkips}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Rondas activas</Text>
          {ROUNDS.map(({ id, name }, index) => (
            <View key={id} style={styles.switchRow}>
              <Text style={styles.switchLabel}>
                Ronda {id}: {name}
              </Text>
              <Switch
                value={settings.rounds[index]}
                onValueChange={() => toggleRound(index)}
              />
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Privacidad</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>
              Mostrar estadísticas individuales
            </Text>
            <Switch
              value={settings.showIndividualStats}
              onValueChange={(showIndividualStats) =>
                update({ showIndividualStats })
              }
            />
          </View>
          <TouchableOpacity
            style={styles.privacyLink}
            onPress={() => router.push("/privacy")}
            accessibilityRole="link"
          >
            <Text style={styles.privacyLinkText}>Política de privacidad</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Resumen</Text>
          <Text style={styles.summaryText}>
            Rondas activas: {settings.rounds.filter(Boolean).length}
          </Text>
          <Text style={styles.summaryText}>
            Tiempo por turno: {settings.timePerTurn}s
          </Text>
          <Text style={styles.summaryText}>
            Palabras por jugador: {settings.wordsPerPlayer}
          </Text>
          <Text style={styles.summaryText}>
            Pases por turno: {formatSkips(settings.skipsPerTurn)}
          </Text>
          <Text style={styles.summaryText}>
            Estadísticas individuales:{" "}
            {settings.showIndividualStats ? "Visibles" : "Ocultas"}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          title="Guardar y volver"
          onPress={saveConfig}
          variant="primary"
          size="large"
        />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.86)",
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  switchLabel: {
    color: "#374151",
    fontWeight: "600",
  },
  privacyLink: {
    paddingVertical: 10,
  },
  privacyLinkText: {
    color: "#1d4ed8",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  summaryText: {
    color: "#374151",
    marginBottom: 6,
    fontWeight: "600",
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#fed7aa",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
});
