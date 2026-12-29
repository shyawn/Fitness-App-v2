import React, { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useColors } from "@/constants/theme";

const WIDTH = 42;
const HEIGHT = 24;
const INSET = 3;
const KNOB = HEIGHT - INSET * 2;

interface ToggleProps {
  label: string; // read out by screen readers
  value: boolean;
  onChange: (value: boolean) => void;
}

// Used instead of React Native's Switch, whose circle is bigger than its track
// on Android.
const Toggle = ({ label, value, onChange }: ToggleProps) => {
  const colors = useColors();
  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: 200 });
  }, [value, progress]);

  const { faint, accent, card, onAccent } = colors;
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [faint, accent]),
  }));
  const knobStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [card, onAccent]),
    transform: [{ translateX: progress.value * (WIDTH - HEIGHT) }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onChange(!value)}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    padding: INSET,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
  },
});

export default Toggle;
