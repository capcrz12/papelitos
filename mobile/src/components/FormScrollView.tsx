import React, { useEffect, useRef } from "react";
import {
  Keyboard,
  ScrollView,
  TextInput,
  type ScrollViewProps,
} from "react-native";

const MARGIN = 16;

/**
 * Lista con campos de texto que, al abrirse el teclado, se desplaza hasta el
 * campo activo. Debe ir dentro de un `KeyboardAvoidingView`.
 */
export function FormScrollView(props: ScrollViewProps) {
  const scrollRef = useRef<ScrollView>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidShow", () => {
      const input = TextInput.State.currentlyFocusedInput();
      const scroll = scrollRef.current;
      if (!input || !scroll) return;

      scroll.getNativeScrollRef()?.measureInWindow((_x, top, _w, height) =>
        input.measureInWindow((_ix, inputTop, _iw, inputHeight) => {
          const hidden = inputTop + inputHeight + MARGIN - (top + height);
          if (hidden > 0) scroll.scrollTo({ y: offsetRef.current + hidden });
        }),
      );
    });
    return () => subscription.remove();
  }, []);

  return (
    <ScrollView
      ref={scrollRef}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      {...props}
      onScroll={(event) => {
        offsetRef.current = event.nativeEvent.contentOffset.y;
      }}
    />
  );
}
