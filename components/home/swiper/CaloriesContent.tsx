import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";
import { goalLeft, goalPercent } from "@/utils/daily";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useSelector } from "react-redux";

interface CaloriesContentProp {
  eaten: number;
  showMacroFraction: boolean;
}

const CaloriesContent = ({ eaten, showMacroFraction }: CaloriesContentProp) => {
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
    <View
      className="flex flex-row items-center justify-between border-[1px] border-[#D7D7D7] bg-white shadow-sm"
      style={styles.container}
    >
      <View>
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text
            style={{ fontSize: hp(4) }}
            className="font-semibold text-neutral-700"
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

        <Text style={{ fontSize: hp(1.5) }} className="text-neutral-700">
          Calories{" "}
          <Text className="font-semibold">
            {showMacroFraction ? "eaten" : left.label}
          </Text>
        </Text>
      </View>

      <AnimatedCircularProgress
        size={100}
        width={7}
        fill={goalPercent(calories.goal, eaten)}
        tintColor="#404040"
        onAnimationComplete={() => {}}
        backgroundColor="#e3e3e3"
      >
        {() => (
          <View style={[styles.flameContainer]}>
            <Ionicons name="flame" color="#404040" size={20} />
          </View>
        )}
      </AnimatedCircularProgress>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  weightFraction: {
    color: "#999",
  },
  flameContainer: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: "#f7f2f2",
  },
});

export default CaloriesContent;
