import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, GradientScreen, ScreenHeader } from "../src/components";

// Mantener sincronizado con privacy-policy.md y privacy-policy.html
const LAST_UPDATE = "17 de diciembre de 2026";

const SECTIONS = [
  {
    title: "Resumen",
    text: "QueRule es un juego que funciona por completo en tu dispositivo. No tiene cuentas de usuario, anuncios ni herramientas de analítica, y no recopila ni comparte datos personales.",
  },
  {
    title: "Datos de la partida",
    text: "Los nombres de los jugadores, sus equipos, los ajustes, las palabras y las puntuaciones se usan solo para jugar, y la aplicación no los envía a ningún servidor. Los nombres, los equipos y los ajustes se guardan en tu dispositivo para que no tengas que volver a introducirlos en la siguiente partida. Si la aplicación se cierra mientras se escriben las palabras, se conservan para que podáis seguir, y se borran al empezar la partida o al salir de esa pantalla. Si dejas una partida a medias, también se guardan sus palabras y puntuaciones para que puedas continuarla, y se borran al terminarla o al sustituirla por otra. La aplicación también recuerda en el dispositivo qué palabras de su lista de sugerencias ya se han jugado, para no repetirlas, y cuántas partidas has terminado, para saber cuándo pedirte una valoración. Si pulsas «Compartir resultado», se crea en tu dispositivo una imagen con las puntuaciones y los nombres de los jugadores, y tú eliges con qué aplicación enviarla. Puedes borrar los nombres, los equipos, las palabras y la partida a medias con el botón «Borrar jugadores», y todos los datos guardados al desinstalar la aplicación.",
  },
  {
    title: "Permisos",
    text: "QueRule no accede al micrófono, la cámara, la ubicación ni los contactos. Solo utiliza permisos técnicos, como los necesarios para reproducir los sonidos del juego.",
  },
  {
    title: "Google Play",
    text: "Si instalas la aplicación desde Google Play, Google puede tratar datos sobre la descarga, el uso o los fallos de la aplicación según su propia política de privacidad y los ajustes de tu dispositivo. Si valoras la aplicación, la valoración se envía a la tienda, donde puede ser pública y también podemos verla.",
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
    <GradientScreen>
      <ScreenHeader
        title="Política de privacidad"
        subtitle={`Última actualización: ${LAST_UPDATE}`}
      />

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
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
