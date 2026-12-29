import { View } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import AnimatedCarousel from "@/components/AnimatedCarousel";
import BodyParts from "@/components/BodyParts";
import ProfileNav from "@/components/ProfileNav";

export default function Workouts() {
  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ProfileNav />

      {/* The photos are the list's header, so the whole page scrolls. */}
      <BodyParts
        header={
          <View style={{ height: hp(32) }}>
            <AnimatedCarousel />
          </View>
        }
      />
    </SafeAreaView>
  );
}
