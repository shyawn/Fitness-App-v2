import { themed, useColors } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";
import { goalLeft, goalPercent } from "@/utils/daily";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { Text } from "@/components/common/AppText";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useSelector } from "react-redux";

interface CaloriesContentProp {
  eaten: number;
  showMacroFraction: boolean;
}

const CaloriesContent = ({ eaten, showMacroFraction }: CaloriesContentProp) => {
  const colors = useColors();
  const styles = useStyles();
  const { calories } = useSelector((state: RootState) => state.macros);
  const left = goalLeft(calories.goal, eaten);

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
    <LinearGradient
      colors={[colors.hero, colors.card]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <View>
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text
            style={{ fontSize: hp(4) }}
            className="font-semibold text-ink"
          >
            {showMacroFraction
              ? eaten
              : left.amount}{" "}
            {showMacroFraction && (
              <Text style={[Typography.subheader, styles.weightFraction]}>
                /{calories.goal}
              </Text>
            )}
          </Text>
        </Animated.View>

        <Text style={{ fontSize: hp(1.5) }} className="text-ink">
          Calories{" "}
          <Text className="font-semibold">
            {showMacroFraction ? "eaten" : left.label}
          </Text>
        </Text>
      </View>

      <AnimatedCircularProgress
        size={100}
        width={9}
        fill={goalPercent(calories.goal, eaten)}
        tintColor={colors.accentInk}
        onAnimationComplete={() => {}}
        backgroundColor={colors.heroTrack}
      >
        {() => (
          <View style={[styles.flameContainer]}>
            <Ionicons name="flame" color={colors.accentInk} size={20} />
          </View>
        )}
      </AnimatedCircularProgress>
    </LinearGradient>
  );
};

const useStyles = themed((c) => ({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: c.line,
    padding: 20,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  weightFraction: {
    color: c.muted,
  },
  flameContainer: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: `${c.heroTrack}99`,
  },
}));

export default CaloriesContent;
