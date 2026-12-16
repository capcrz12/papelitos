import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../src/components/Button";

// Mantener sincronizado con privacy-policy.md y privacy-policy.html
const LAST_UPDATE = "16 de diciembre de 2026";

const SECTIONS = [
  {
    title: "Resumen",
    text: "QueRule es un juego que funciona por completo en tu dispositivo. No tiene cuentas de usuario, anuncios ni herramientas de analítica, y no recopila ni comparte datos personales.",
  },
  {
    title: "Datos de la partida",
    text: "Los nombres de jugadores y equipos, las palabras y las puntuaciones que introduces se usan solo para jugar. Se mantienen temporalmente en la memoria del dispositivo: la aplicación no los guarda de forma permanente ni los envía a ningún servidor.",
  },
  {
    title: "Permisos",
    text: "QueRule no accede al micrófono, la cámara, la ubicación ni los contactos. Solo utiliza permisos técnicos, como los necesarios para reproducir los sonidos del juego.",
  },
  {
    title: "Google Play",
    text: "Si instalas la aplicación desde Google Play, Google puede tratar datos sobre la descarga, el uso o los fallos de la aplicación según su propia política de privacidad y los ajustes de tu dispositivo.",
  },
  {
    title: "Tus derechos",
    text: "Como no recopilamos datos personales, no conservamos información tuya que podamos consultar, corregir o eliminar. Si nos escribes por correo, usaremos tu dirección y tu mensaje únicamente para responderte, y puedes pedirnos que los eliminemos.",
  },
  {
    title: "Cambios en esta política",
    text: "Si cambia la forma en que la aplicación trata los datos, actualizaremos esta política y la fecha que aparece al principio.",
  },
  {
    title: "Contacto",
    text: "Para cualquier pregunta sobre privacidad, escribe a carlospcrz01.dev@gmail.com.",
  },
];

export default function PrivacyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={["#fff4d9", "#ffe4d6", "#f7f7ff"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Política de privacidad</Text>
        <Text style={styles.subtitle}>Última actualización: {LAST_UPDATE}</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text} selectable>
              {section.text}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          title="Volver"
          onPress={() => router.back()}
          variant="primary"
          size="large"
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: "rgba(255,255,255,0.86)",
    borderBottomWidth: 1,
    borderBottomColor: "#fed7aa",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    color: "#6b7280",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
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
    marginBottom: 8,
  },
  text: {
    color: "#374151",
    lineHeight: 21,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#fed7aa",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
});
