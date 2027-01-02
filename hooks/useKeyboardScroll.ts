import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
  TextInput,
} from "react-native";

// Space left between the box being typed in and the keyboard.
const GAP = 24;

// The app draws behind the keyboard on Android, so the screen doesn't shrink
// when it opens. This scrolls a list until the focused box is above it.
export function useKeyboardScroll<T>() {
  const listRef = useRef<FlatList<T> | null>(null);
  const offset = useRef(0);
  const [keyboard, setKeyboard] = useState<{
    top: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", ({ endCoordinates }) => {
      const { screenY, height } = endCoordinates;
      const screenHeight = Dimensions.get("screen").height;
      setKeyboard({ top: Math.min(screenY, screenHeight - height), height });
    });
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboard(null),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const showFocusedBox = useCallback(() => {
    if (!keyboard) return;
    TextInput.State.currentlyFocusedInput()?.measureInWindow(
      (_x, y, _width, height) => {
        const hidden = y + height + GAP - keyboard.top;
        if (hidden > 0) {
          listRef.current?.scrollToOffset({ offset: offset.current + hidden });
        }
      },
    );
  }, [keyboard]);

  // Runs once the list has its extra space, or the last rows couldn't scroll
  // far enough.
  useEffect(showFocusedBox, [showFocusedBox]);

  return {
    listRef,
    keyboardHeight: keyboard?.height ?? 0,
    // For moving to another box while the keyboard is already open.
    onFocus: showFocusedBox,
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = event.nativeEvent.contentOffset.y;
    },
  };
}
