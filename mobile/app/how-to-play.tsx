import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen, ScreenHeader } from "../src/components";
import { ROUNDS } from "../src/game/rounds";

const STEPS = [
  {
    title: "Formad equipos",
    text: "De dos a cinco equipos, con al menos dos jugadores en cada uno.",
  },
  {
    title: "Escribid palabras",
    text: "El móvil pasa de mano en mano y cada jugador escribe las suyas en secreto, de cualquier categoría. Si no se os ocurre ninguna, el dado la sugiere.",
  },
  {
    title: "Adivinad por turnos",
    text: "Una persona da pistas y su equipo acierta todas las palabras que pueda antes de que acabe el tiempo.",
  },
  {
    title: "Ganad rondas",
    text: "La ronda termina cuando se aciertan todas las palabras, y la gana el equipo con más aciertos. En la siguiente vuelven las mismas palabras con otra regla.",
  },
];

export default function HowToPlayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <GradientScreen>
      <ScreenHeader
        title="Cómo se juega"
        subtitle="Las mismas palabras, cada vez más difícil"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {STEPS.map(({ title, text }, index) => (
            <View key={title} style={styles.step}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <View style={styles.stepTexts}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.text}>{text}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Las rondas</Text>
        <View style={styles.card}>
          {ROUNDS.map(({ id, name, description }) => (
            <View key={id}>
              <Text style={styles.title}>
                {id}. {name}
              </Text>
              <Text style={styles.text}>{description}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button title="Volver" onPress={() => router.back()} size="large" />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 14,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 16,
    backgroundColor: "rgba(255, 255, 255, 0.86)",
  },
  step: {
    flexDirection: "row",
    gap: 14,
  },
  stepNumber: {
    minWidth: 22,
    color: "#c2410c",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
  },
  stepTexts: {
    flex: 1,
  },
  sectionTitle: {
    marginTop: 4,
    color: "#111827",
    fontSize: 20,
    fontWeight: "800",
  },
  title: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800",
  },
  text: {
    marginTop: 2,
    color: "#374151",
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
