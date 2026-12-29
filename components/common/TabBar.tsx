import React, { useEffect, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { themed, useColors } from "@/constants/theme";
import { useBottomSheet } from "./BottomSheetComp";
import QuickAdd from "./QuickAdd";

const HEIGHT = 64;
const BUTTON = 56;
const CORNER = 24;
const PADDING = 6;
const GAP = BUTTON + 24; // between the middle tabs, for the plus button
const GLOW = 46;
const SPRING = { mass: 1, damping: 28, stiffness: 260 };
const NOTCH = { halfWidth: 52, depth: 37 };

// Scroll views on tab screens need this much space below their content.
export const TAB_BAR_SPACE = 130;

const ICONS = {
  home: "home",
  myPlan: "barbell",
  workouts: "body",
  profile: "person",
} as const;

// A rounded bar with a dip at the top centre for the plus button.
const barPath = (width: number) => {
  const mid = width / 2;
  const { halfWidth, depth } = NOTCH;
  const right = width - 1;
  const bottom = HEIGHT - 1;
  return [
    `M ${CORNER} 1 H ${mid - halfWidth}`,
    `C ${mid - 32} 1 ${mid - 38} ${depth} ${mid} ${depth}`,
    `C ${mid + 38} ${depth} ${mid + 32} 1 ${mid + halfWidth} 1`,
    `H ${right - CORNER} Q ${right} 1 ${right} ${CORNER}`,
    `V ${bottom - CORNER} Q ${right} ${bottom} ${right - CORNER} ${bottom}`,
    `H ${CORNER} Q 1 ${bottom} 1 ${bottom - CORNER}`,
    `V ${CORNER} Q 1 1 ${CORNER} 1 Z`,
  ].join(" ");
};

const TabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width - 32, 440);
  const { expandSheet, closeSheet } = useBottomSheet();

  // Otherwise the bar rides up on top of the keyboard and covers the sets.
  const [isTyping, setIsTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () =>
      setIsTyping(true),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setIsTyping(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // A soft circle that slides behind the open tab's icon.
  const position = useSharedValue(state.index);
  useEffect(() => {
    position.value = withSpring(state.index, SPRING);
  }, [state.index, position]);
  const tabWidth = (width - PADDING * 2 - GAP) / 4;
  const stops = [0, 1, 2, 3].map(
    (idx) => PADDING + tabWidth * (idx + 0.5) + (idx > 1 ? GAP : 0) - GLOW / 2,
  );
  const glowStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(position.value, [0, 1, 2, 3], stops) },
    ],
  }));

  const press = useSharedValue(1);
  const plusStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: press.value },
      { rotate: `${interpolate(press.value, [0.85, 1], [90, 0])}deg` },
    ],
  }));

  if (isTyping) return null;

  const tabs = state.routes.map((route, index) => {
    const isFocused = state.index === index;
    const name = ICONS[route.name as keyof typeof ICONS];
    const label = descriptors[route.key].options.title ?? route.name;

    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: isFocused }}
        style={styles.tab}
        onPress={() => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
      >
        <Ionicons
          name={isFocused ? name : `${name}-outline`}
          size={25}
          color={isFocused ? colors.accent : colors.onBar}
        />
      </Pressable>
    );
  });

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 8) + 4 },
      ]}
    >
      {/* Fades the page out, so content never runs into the bar. */}
      <LinearGradient
        pointerEvents="none"
        colors={[`${colors.canvas}00`, colors.canvas]}
        locations={[0, 0.75]}
        style={styles.fade}
      />

      {/* Tall enough to hold the plus button: Android ignores taps outside. */}
      <View
        pointerEvents="box-none"
        style={{ width, height: HEIGHT + BUTTON / 2 }}
      >
        <View style={styles.bar}>
          <Svg width={width} height={HEIGHT} style={StyleSheet.absoluteFill}>
            <Path
              d={barPath(width)}
              fill={colors.bar}
              stroke={colors.barLine}
              strokeWidth={1}
            />
          </Svg>
          <Animated.View style={[styles.glow, glowStyle]} />
          {tabs.slice(0, 2)}
          <View style={{ width: GAP }} />
          {tabs.slice(2)}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add"
          style={styles.plus}
          onPressIn={() => {
            press.value = withSpring(0.85, SPRING);
          }}
          onPressOut={() => {
            press.value = withSpring(1, SPRING);
          }}
          onPress={() => expandSheet(<QuickAdd onClose={closeSheet} />)}
        >
          <Animated.View style={[styles.plusCircle, plusStyle]}>
            <Ionicons name="add" size={32} color={colors.onAccent} />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: -10,
  },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: HEIGHT,
    flexDirection: "row",
    paddingHorizontal: PADDING,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    left: 0,
    top: (HEIGHT - GLOW) / 2,
    width: GLOW,
    height: GLOW,
    borderRadius: GLOW / 2,
    backgroundColor: `${c.accent}26`,
  },
  plus: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
  },
  plusCircle: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.accent,
  },
}));

export default TabBar;
