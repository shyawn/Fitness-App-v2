import { themed, useColors } from "@/constants/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Text } from "@/components/common/AppText";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { BlurView } from "expo-blur";

const StepsBlockComp = () => {
  const colors = useColors();
  const styles = useStyles();
  const [isBlurred, setIsBlurred] = useState(true);

  return (
    <View className="flex flex-row gap-3" style={styles.mainContainer}>
      <View
        className="flex border-[1px] border-line bg-card"
        style={styles.container}
      >
        <View style={isBlurred && { opacity: 0.5 }}>
          <Text className="text-[20px] font-semibold text-ink">
            0 <Text className="font-medium text-[14px]">/10000</Text>
          </Text>
          <Text className="text-[12px] font-semibold text-ink">
            Steps Today
          </Text>

          <AnimatedCircularProgress
            style={styles.stepsProgress}
            size={100}
            width={7}
            fill={0}
            // fill={calcMacrosFulfilled(goal, tracked)}
            tintColor={colors.ink}
            onAnimationComplete={() => {}}
            backgroundColor={colors.line}
          >
            {() => (
              <View style={[styles.stepContainer]}>
                <Ionicons name="flame" color={colors.ink} size={20} />
              </View>
            )}
          </AnimatedCircularProgress>
        </View>

        {isBlurred && (
          <BlurView
            intensity={30}
            style={StyleSheet.absoluteFill}
            tint="light"
          />
        )}

        <TouchableOpacity style={styles.healthAppContainer}>
          <Ionicons name="heart-outline" color={colors.accentInk} size={32} />

          <View className="flex-1">
            <Text className="text-[10px] text-ink">
              Connect your health app to track your steps
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View
        className="flex border-[1px] border-line bg-card"
        style={styles.container}
      >
        <View className="flex flex-row gap-1 mb-4">
          <Ionicons
            style={{ marginTop: 4 }}
            name="flame"
            color={colors.ink}
            size={18}
          />
          <View>
            <Text className="text-[20px] font-semibold text-ink">
              0
            </Text>
            <Text className="text-[12px] font-medium text-ink">
              Calories burned
            </Text>
          </View>
        </View>

        <View className="flex flex-row gap-3 items-center">
          <View className="w-[28px] h-[28px] rounded-full flex items-center justify-center bg-accent">
            <Ionicons name="footsteps-outline" color={colors.onAccent} size={16} />
          </View>
          <View>
            <Text className="text-[12px] font-medium text-ink mb-[2px]">
              Steps
            </Text>

            <View className="flex items-center justify-center w-[32px] py-[2px] rounded-full bg-raised">
              <Text className="text-[12px] text-ink">+0</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  mainContainer: {
    height: hp(27.5),
  },
  container: {
    width: wp(43),
    padding: 16,
    paddingHorizontal: 16,
    borderRadius: 24,
  },
  healthAppContainer: {
    position: "absolute",
    zIndex: 10,
    left: 0,
    right: 0,
    bottom: "30%",
    marginHorizontal: 14,
    height: "55%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: c.card,
    paddingHorizontal: 8,
    paddingVertical: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
  },
  stepContainer: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: c.raised,
  },
  stepsProgress: {
    marginTop: 20,
    marginHorizontal: "auto",
  },
}));

export default StepsBlockComp;
