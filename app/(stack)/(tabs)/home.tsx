import React from "react";
import { ScrollView } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import FoodList from "@/components/home/FoodList";
import { TAB_BAR_SPACE } from "@/components/common/TabBar";
import HomeNav from "@/components/HomeNav";
import MacroContainer from "@/components/home/swiper/MacroContainer";
import StepsBlockComp from "@/components/home/swiper/StepsBlockComp";
import WaterTrackContainer from "@/components/home/swiper/WaterTrackContainer";
import { FEATURES } from "@/constants";
import { RootState } from "@/store/store";

export default function Home() {
  // Everything below the calendar is for the day picked in it.
  const date = useSelector((state: RootState) => state.calendar.selectedDay);

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <HomeNav title="Home" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: TAB_BAR_SPACE,
        }}
        showsVerticalScrollIndicator={false}
      >
        {[MacroContainer, FoodList, WaterTrackContainer].map((Card, idx) => (
          <Animated.View
            key={idx}
            entering={FadeInDown.duration(350).delay(idx * 80)}
          >
            <Card date={date} />
          </Animated.View>
        ))}
        {FEATURES.steps && <StepsBlockComp />}
      </ScrollView>
    </SafeAreaView>
  );
}
