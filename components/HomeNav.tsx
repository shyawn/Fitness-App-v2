import React from "react";
import { View } from "react-native";
import { Typography } from "@/constants/typography";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Text } from "./common/AppText";
import ScheduleSwiper from "./ScheduleSwiper";

interface HomeNavProps {
  title: string;
}

const HomeNav = ({ title }: HomeNavProps) => {
  const { username } = useSelector((state: RootState) => state.profile);
  const isHomePage = title === "Home";

  return (
    <View>
      <View className="px-6 mt-6 mb-3">
        <Text className="font-bold" style={Typography.header}>
          {isHomePage ? "Welcome, " : title}
          {isHomePage && (
            <Text className="capitalize text-accent-ink">
              {username ? username.split(" ")[0] : "Athlete"}
            </Text>
          )}
        </Text>
      </View>

      <ScheduleSwiper workout={!isHomePage} />
    </View>
  );
};

export default HomeNav;
