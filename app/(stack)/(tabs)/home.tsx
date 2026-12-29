import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useSelector } from "react-redux";
import FoodList from "@/components/home/FoodList";
import HomeNav from "@/components/HomeNav";
import MacroContainer from "@/components/home/swiper/MacroContainer";
import StepsBlockComp from "@/components/home/swiper/StepsBlockComp";
import WaterTrackContainer from "@/components/home/swiper/WaterTrackContainer";
import { FEATURES } from "@/constants";
import { RootState } from "@/store/store";
import { toDateKey } from "@/utils/daily";

export default function Home() {
  // Everything below the calendar is for the day picked in it.
  const date = toDateKey(useSelector((state: RootState) => state.schedule));

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <StatusBar style="dark" />
      <HomeNav title="Home" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <MacroContainer date={date} />
        <FoodList date={date} />
        <WaterTrackContainer date={date} />
        {FEATURES.steps && <StepsBlockComp />}
      </ScrollView>
    </SafeAreaView>
  );
}
