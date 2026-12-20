import React, { useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import type { MatchResult } from "../../game/types";
import { Button } from "../Button";
import { ShareCard } from "./ShareCard";

interface ShareResultProps {
  result: MatchResult;
  /** Se llama al pulsar el botón. */
  onShare: () => void;
}

/** Botón que convierte el resultado en una imagen y abre el menú de compartir. */
export function ShareResult({ result, onShare }: ShareResultProps) {
  const cardRef = useRef<View>(null);
  const [isSharing, setIsSharing] = useState(false);

  const share = async () => {
    onShare();
    setIsSharing(true);
    try {
      const uri = await captureRef(cardRef, { format: "png" });
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        UTI: "public.png",
        dialogTitle: "Compartir resultado",
      });
    } catch {
      Alert.alert(
        "No se pudo compartir",
        "Inténtalo otra vez o haz una captura de pantalla.",
      );
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <>
      <Button
        title="Compartir resultado"
        onPress={share}
        variant="secondary"
        loading={isSharing}
      />
      {/* Tiene que estar montada para poder capturarla, pero no debe verse. */}
      <View
        ref={cardRef}
        collapsable={false}
        style={styles.offscreen}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ShareCard result={result} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  offscreen: {
    position: "absolute",
    // Anclada abajo: hacia arriba no alarga el contenido desplazable.
    bottom: 0,
    left: -2000,
  },
});
