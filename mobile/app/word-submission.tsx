import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AnimatePresence, MotiView } from "moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  FormScrollView,
  GradientScreen,
  Input,
  LoadingOverlay,
  ScreenHeader,
} from "../src/components";
import { suggestWord } from "../src/game/suggestions";
import { getTeam } from "../src/game/teams";
import { findRepeatedWord, MAX_WORD_LENGTH } from "../src/game/words";
import { useConfirmExit } from "../src/hooks/useConfirmExit";
import { useMatch } from "../src/state/MatchContext";
import { loadUsedWords } from "../src/state/usedWordsStorage";
import {
  clearWordDraft,
  createEmptyWords,
  getPendingPlayer,
  hasWords,
  loadWordDraft,
  saveWordDraft,
  type WordDraft,
} from "../src/state/wordDraftStorage";

const discardDraft = () => void clearWordDraft();

export default function WordSubmissionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setup, startMatch } = useMatch();
  const { players } = setup;
  const { wordsPerPlayer } = setup.settings;

  const [submitted, setSubmitted] = useState<WordDraft["submitted"]>({});
  const [revealInput, setRevealInput] = useState(false);
  const [currentWords, setCurrentWords] = useState(() =>
    createEmptyWords(wordsPerPlayer),
  );
  /** Última sugerencia de cada campo: mientras no se edite, se puede cambiar. */
  const [suggestions, setSuggestions] = useState<Record<number, string>>({});
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [isPreparingGame, setIsPreparingGame] = useState(false);

  const currentPlayer = getPendingPlayer(players, submitted);
  const currentPlayerId = currentPlayer?.id;
  const submittedCount = Object.keys(submitted).length;
  const isLastPlayer = submittedCount === players.length - 1;

  useEffect(() => {
    let isMounted = true;
    void loadUsedWords().then((words) => {
      if (isMounted) setUsedWords(words);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Solo hay borrador si la app se cerró mientras se escribían las palabras.
  useEffect(() => {
    let isMounted = true;
    void loadWordDraft(players, wordsPerPlayer).then((draft) => {
      if (!isMounted) return;
      setIsDraftLoaded(true);
      if (!draft) return;

      setSubmitted(draft.submitted);
      setCurrentWords(draft.typing.words);
      Alert.alert(
        "Palabras recuperadas",
        "La carga de palabras se quedó a medias. Podéis seguir donde estabais.",
        [
          {
            text: "Empezar de cero",
            style: "destructive",
            onPress: () => {
              setSubmitted({});
              setCurrentWords(createEmptyWords(wordsPerPlayer));
              setRevealInput(false);
            },
          },
          { text: "Seguir", style: "cancel" },
        ],
      );
    });
    return () => {
      isMounted = false;
    };
    // Los jugadores y los ajustes no cambian mientras se ve esta pantalla.
  }, [players, wordsPerPlayer]);

  // Hasta terminar la carga no se guarda, para no pisar el borrador anterior.
  useEffect(() => {
    if (!isDraftLoaded || !currentPlayerId) return;
    const draft: WordDraft = {
      wordsPerPlayer,
      submitted,
      typing: { playerId: currentPlayerId, words: currentWords },
    };
    void (hasWords(draft) ? saveWordDraft(draft) : clearWordDraft());
  }, [isDraftLoaded, currentPlayerId, wordsPerPlayer, submitted, currentWords]);

  const allowExit = useConfirmExit({
    enabled:
      submittedCount > 0 || currentWords.some((word) => word.trim() !== ""),
    title: "Salir de la carga de palabras",
    message: "Se perderán las palabras escritas. ¿Quieres salir?",
    cancelLabel: "Seguir escribiendo",
    onExit: discardDraft,
  });

  const submitCurrentPlayerWords = () => {
    if (!currentPlayer) return;
    const cleaned = currentWords.map((word) => word.trim()).filter(Boolean);

    if (cleaned.length !== wordsPerPlayer) {
      Alert.alert(
        "Faltan palabras",
        `Debes escribir exactamente ${wordsPerPlayer} palabras.`,
      );
      return;
    }

    const allWords = Object.values(submitted).flat();
    const repeated = findRepeatedWord(cleaned, allWords);
    if (repeated) {
      Alert.alert(
        "Palabra repetida",
        `"${repeated}" ya está en la partida. Escribe otra.`,
      );
      return;
    }

    if (isLastPlayer) {
      setIsPreparingGame(true);
      setTimeout(() => {
        startMatch([...allWords, ...cleaned]);
        allowExit();
        router.replace("/game");
      }, 700);
      return;
    }

    setSubmitted({ ...submitted, [currentPlayer.id]: cleaned });
    setCurrentWords(createEmptyWords(wordsPerPlayer));
    setSuggestions({});
    setRevealInput(false);
  };

  const updateWord = (index: number, value: string) => {
    setCurrentWords((previous) =>
      previous.map((word, i) => (i === index ? value : word)),
    );
  };

  const canSuggest = (index: number) =>
    currentWords[index].trim() === "" ||
    currentWords[index] === suggestions[index];

  const suggest = (index: number) => {
    const taken = [...Object.values(submitted).flat(), ...currentWords];
    const word = suggestWord(taken, usedWords);
    if (!word) return;
    setSuggestions((previous) => ({ ...previous, [index]: word }));
    updateWord(index, word);
  };

  if (!currentPlayer) {
    return (
      <GradientScreen style={styles.centerContainer}>
        <Text style={styles.errorText}>No hay jugadores configurados.</Text>
        <Button
          title="Volver a configurar"
          onPress={() => router.dismissTo("/teams")}
          variant="primary"
          size="large"
        />
      </GradientScreen>
    );
  }

  if (!isDraftLoaded) return <GradientScreen />;

  const currentTeam = getTeam(currentPlayer.team);

  return (
    <GradientScreen>
      <KeyboardAvoidingView style={styles.keyboardArea} behavior="padding">
        <ScreenHeader
          title="Carga de palabras"
          subtitle={`Jugador ${submittedCount + 1} de ${players.length}`}
        />

        <AnimatePresence>
          {!revealInput ? (
            <MotiView
              key="handoff"
              from={{ opacity: 0, scale: 0.96, translateY: 16 }}
              animate={{ opacity: 1, scale: 1, translateY: 0 }}
              exit={{ opacity: 0, scale: 0.96, translateY: -16 }}
              transition={{ type: "timing", duration: 300 }}
              style={styles.handoffCard}
            >
              <Text style={styles.handoffTitle}>Pasa el dispositivo a:</Text>
              <Text
                style={[styles.playerName, { color: currentTeam.textColor }]}
              >
                {currentPlayer.name}
              </Text>
              <Text style={styles.playerTeam}>{currentTeam.name}</Text>
              <Button
                title="Ya lo tiene"
                onPress={() => setRevealInput(true)}
                variant="primary"
                size="large"
              />
            </MotiView>
          ) : (
            <MotiView
              key="form"
              from={{ opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              exit={{ opacity: 0, translateY: -16 }}
              transition={{ type: "timing", duration: 260 }}
              style={styles.revealArea}
            >
              <FormScrollView
                style={styles.form}
                contentContainerStyle={styles.formContent}
              >
                {currentWords.map((word, index) => (
                  <MotiView
                    key={`${currentPlayer.id}_${index}`}
                    from={{ opacity: 0, translateX: -14 }}
                    animate={{ opacity: 1, translateX: 0 }}
                    transition={{
                      type: "timing",
                      duration: 260,
                      delay: index * 55,
                    }}
                    style={styles.wordCard}
                  >
                    <View style={styles.wordHeader}>
                      <Text style={styles.wordLabel}>Palabra {index + 1}</Text>
                      {canSuggest(index) && (
                        <TouchableOpacity
                          style={styles.suggest}
                          onPress={() => suggest(index)}
                          accessibilityRole="button"
                          accessibilityLabel={`Sugerir palabra ${index + 1}`}
                        >
                          <Ionicons name="dice" size={20} color="#2563eb" />
                          <Text style={styles.suggestText}>
                            {word.trim() === "" ? "Sugerir" : "Otra"}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    <Input
                      value={word}
                      onChangeText={(value) => updateWord(index, value)}
                      placeholder={`Escribe palabra ${index + 1}`}
                      autoCorrect={false}
                      maxLength={MAX_WORD_LENGTH}
                    />
                  </MotiView>
                ))}
              </FormScrollView>

              <View
                style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}
              >
                <TouchableOpacity onPress={() => setRevealInput(false)}>
                  <Text style={styles.backLink}>Ocultar y volver</Text>
                </TouchableOpacity>
                <Button
                  title={
                    isLastPlayer
                      ? "Empezar partida"
                      : "Guardar y siguiente jugador"
                  }
                  onPress={submitCurrentPlayerWords}
                  variant="primary"
                  size="large"
                />
              </View>
            </MotiView>
          )}
        </AnimatePresence>
      </KeyboardAvoidingView>
      <LoadingOverlay visible={isPreparingGame} title="Mezclando palabras..." />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    padding: 20,
    justifyContent: "center",
    gap: 16,
  },
  errorText: {
    textAlign: "center",
    fontSize: 18,
    color: "#b91c1c",
    fontWeight: "700",
  },
  handoffCard: {
    margin: 20,
    padding: 20,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.86)",
    borderWidth: 1,
    borderColor: "#fed7aa",
    gap: 12,
  },
  handoffTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
  },
  playerName: {
    fontSize: 34,
    fontWeight: "800",
    textAlign: "center",
    color: "#1d4ed8",
  },
  playerTeam: {
    textAlign: "center",
    color: "#374151",
    marginBottom: 8,
    fontWeight: "600",
  },
  keyboardArea: {
    flex: 1,
  },
  form: {
    flex: 1,
  },
  revealArea: {
    flex: 1,
  },
  formContent: {
    padding: 16,
    gap: 12,
  },
  wordCard: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  wordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 44,
  },
  suggest: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  suggestText: {
    color: "#2563eb",
    fontWeight: "700",
  },
  wordLabel: {
    color: "#374151",
    fontWeight: "700",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#fed7aa",
    padding: 16,
    backgroundColor: "rgba(255,255,255,0.9)",
    gap: 12,
  },
  backLink: {
    textAlign: "center",
    color: "#2563eb",
    fontWeight: "700",
  },
});
