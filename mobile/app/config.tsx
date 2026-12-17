import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  GradientScreen,
  ModeOption,
  OptionGroup,
  ScreenHeader,
  SwitchRow,
} from "../src/components";
import { ROUNDS } from "../src/game/rounds";
import {
  findGameMode,
  formatRules,
  GAME_MODES,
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
  const [isCustom, setIsCustom] = useState(!findGameMode(setup.settings));
  const selectedMode = isCustom ? undefined : findGameMode(settings);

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
      <ScreenHeader
        title="Configurar partida"
        subtitle="Elige un modo o ajústalo a tu gusto"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.modes} accessibilityRole="radiogroup">
          {GAME_MODES.map((mode) => (
            <ModeOption
              key={mode.id}
              title={mode.name}
              detail={formatRules(mode.rules)}
              selected={selectedMode === mode}
              onPress={() => {
                setIsCustom(false);
                update(mode.rules);
              }}
            />
          ))}
          <ModeOption
            title="Personalizada"
            detail={isCustom ? formatRules(settings) : "Elige cada ajuste"}
            selected={isCustom}
            onPress={() => setIsCustom(true)}
          />
        </View>

        {isCustom && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Tiempo por turno</Text>
            <OptionGroup
              options={TIME_OPTIONS}
              value={settings.timePerTurn}
              onChange={(timePerTurn) => update({ timePerTurn })}
              formatOption={(value) => `${value}s`}
            />
            <Text style={styles.sectionTitle}>Palabras por jugador</Text>
            <OptionGroup
              options={WORDS_OPTIONS}
              value={settings.wordsPerPlayer}
              onChange={(wordsPerPlayer) => update({ wordsPerPlayer })}
            />
            <Text style={styles.sectionTitle}>Pases por turno</Text>
            <OptionGroup
              options={SKIP_OPTIONS}
              value={settings.skipsPerTurn}
              onChange={(skipsPerTurn) => update({ skipsPerTurn })}
              formatOption={formatSkips}
            />
            <Text style={styles.sectionTitle}>Rondas</Text>
            <View>
              {ROUNDS.map(({ id, name }, index) => (
                <SwitchRow
                  key={id}
                  label={`${id}. ${name}`}
                  value={settings.rounds[index]}
                  onChange={() => toggleRound(index)}
                />
              ))}
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferencias</Text>
          <View>
            <SwitchRow
              label="Sonido"
              value={settings.sound}
              onChange={(sound) => update({ sound })}
            />
            <SwitchRow
              label="Vibración"
              value={settings.vibration}
              onChange={(vibration) => update({ vibration })}
            />
            <SwitchRow
              label="Estadísticas individuales"
              value={settings.showIndividualStats}
              onChange={(showIndividualStats) =>
                update({ showIndividualStats })
              }
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.privacyLink}
          onPress={() => router.push("/privacy")}
          accessibilityRole="link"
        >
          <Text style={styles.privacyLinkText}>Política de privacidad</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button title="Guardar y volver" onPress={saveConfig} size="large" />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
  },
  modes: {
    gap: 10,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
    backgroundColor: "rgba(255, 255, 255, 0.86)",
  },
  sectionTitle: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800",
  },
  privacyLink: {
    alignSelf: "center",
    padding: 10,
  },
  privacyLinkText: {
    color: "#1d4ed8",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
