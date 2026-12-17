import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ModeOptionProps {
  title: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
}

export function ModeOption({
  title,
  detail,
  selected,
  onPress,
}: ModeOptionProps) {
  return (
    <TouchableOpacity
      style={[styles.option, selected && styles.selected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Ionicons
        name={selected ? "radio-button-on" : "radio-button-off"}
        size={24}
        color={selected ? "#1d4ed8" : "#6b7280"}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: "rgba(255, 255, 255, 0.86)",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  selected: {
    borderColor: "#1d4ed8",
    backgroundColor: "#ffffff",
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
  },
  detail: {
    color: "#4b5563",
    fontSize: 14,
    fontWeight: "600",
  },
});
