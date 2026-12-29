import React from "react";
import { View } from "react-native";
import { Typography } from "@/constants/typography";
import { Text } from "./common/AppText";

const ProfileNav = () => (
  <View className="px-6 mt-6 pb-3">
    <Text style={Typography.header} className="font-bold">
      Ready to <Text className="text-accent-ink">workout</Text>
    </Text>
  </View>
);

export default ProfileNav;
