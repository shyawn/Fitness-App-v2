import React from "react";
import { View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import { Text } from "@/components/common/AppText";
import BackIcon from "@/components/common/BackIcon";
import Toggle from "@/components/common/Toggle";
import { useColors, useTheme } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { setTheme } from "@/store/settings/settingsSlice";

export default function Preferences() {
  const dispatch = useDispatch();
  const colors = useColors();
  const isDark = useTheme() === "dark";

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text
          className="mt-6 text-center font-semibold"
          style={Typography.subheader}
        >
          Preferences
        </Text>

        <View className="mt-10 flex-row items-center gap-4 rounded-2xl border border-line bg-card p-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-raised">
            <Ionicons
              name={isDark ? "moon-outline" : "sunny-outline"}
              size={20}
              color={colors.accentInk}
            />
          </View>
          <View className="flex-1">
            <Text className="text-[16px] font-medium">Dark mode</Text>
            <Text className="text-[13px] text-muted">
              Turn off for a light background
            </Text>
          </View>
          <Toggle
            label="Dark mode"
            value={isDark}
            onChange={(value) => {
              dispatch(setTheme(value ? "dark" : "light"));
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
