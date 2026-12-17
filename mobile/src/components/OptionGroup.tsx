import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface OptionGroupProps<T> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  formatOption?: (value: T) => string;
}

/** Fila de botones de la que se elige una sola opción. */
export function OptionGroup<T extends string | number | null>({
  options,
  value,
  onChange,
  formatOption = String,
}: OptionGroupProps<T>) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isActive = option === value;
        return (
          <TouchableOpacity
            key={String(option)}
            style={[styles.button, isActive && styles.buttonActive]}
            onPress={() => onChange(option)}
          >
            <Text style={[styles.text, isActive && styles.textActive]}>
              {formatOption(option)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  button: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#ffffff",
  },
  buttonActive: {
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb",
  },
  text: {
    color: "#374151",
    fontWeight: "600",
  },
  textActive: {
    color: "#1d4ed8",
  },
});
