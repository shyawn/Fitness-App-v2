import { themed, useColors } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { goalLeft, goalPercent } from "@/utils/daily";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { Text } from "@/components/common/AppText";
import { AnimatedCircularProgress } from "react-native-circular-progress";

interface MacroBlockCompProps {
  macroType: string;
  tracked: number;
  goal: number;
  showMacroFraction: boolean;
}

const MacroBlockComp = ({
  macroType,
  tracked,
  goal,
  showMacroFraction,
}: MacroBlockCompProps) => {
  const colors = useColors();
  const styles = useStyles();
  const macroIcon =
    macroType.toLowerCase() === "protein"
      ? "fish-sharp"
      : macroType.toLowerCase() === "carbs"
      ? "nutrition-sharp"
      : "fast-food-sharp";

  const macroColor =
    macroType.toLowerCase() === "protein"
      ? colors.protein
      : macroType.toLowerCase() === "carbs"
      ? colors.carbs
      : colors.fats;

  const left = goalLeft(goal, tracked);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [showMacroFraction]);

  return (
    <View style={styles.macroContainer}>
      <Animated.View style={{ opacity: fadeAnim }}>
        <Text className="font-semibold text-ink mb-[1px]">
          {showMacroFraction ? `${tracked} ` : left.amount}
          {!showMacroFraction && "g"}

          {showMacroFraction && (
            <Text style={[Typography.smallBody, styles.weightFraction]}>
              / {goal}g
            </Text>
          )}
        </Text>
      </Animated.View>

      <Text className="text-[12px] text-ink mb-5">
        {macroType}{" "}
        <Text className="font-medium">
          {showMacroFraction ? "eaten" : left.label}
        </Text>
      </Text>

      <AnimatedCircularProgress
        size={50}
        width={4}
        fill={goalPercent(goal, tracked)}
        tintColor={macroColor}
        onAnimationComplete={() => {}}
        backgroundColor={`${macroColor}38`}
      >
        {() => (
          <View
            style={[styles.iconContainer, { backgroundColor: `${macroColor}24` }]}
          >
            <Ionicons name={macroIcon} color={macroColor} size={14} />
          </View>
        )}
      </AnimatedCircularProgress>
    </View>
  );
};

const useStyles = themed((c) => ({
  macroContainer: {
    width: "32%",
    backgroundColor: c.card,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
  },
  iconContainer: {
    padding: 6,
    borderRadius: 20,
  },
  weightFraction: {
    color: c.muted,
  },
}));

export default MacroBlockComp;
