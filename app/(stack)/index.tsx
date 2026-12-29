import { Image, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter } from "expo-router";
import palette from "@/constants/palette.json";

// Always dark, as it sits on a dark photo.
export default function Index() {
  const router = useRouter();

  return (
    <View className="flex-1 flex justify-end">
      <Image
        className="h-full w-full absolute"
        source={require("../../assets/images/welcome.png")}
      />
      <LinearGradient
        colors={["transparent", palette.dark.canvas]}
        style={{ width: wp(100), height: hp(70) }}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.8 }}
        className="flex justify-end pb-12 gap-8"
      >
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          className="flex items-center"
        >
          <Text
            style={{ fontSize: hp(5) }}
            className="text-white font-bold tracking-wide"
          >
            My<Text className="text-accent">Fitness</Text>App
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <TouchableOpacity
            style={{ height: hp(7), width: wp(80) }}
            // Replaces this screen, so back from Home doesn't return here.
            onPress={() => router.replace("/home")}
            className="bg-accent flex items-center justify-center mx-auto rounded-2xl"
          >
            <Text className="text-on-accent text-[18px] font-bold">
              Get started
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>
      <StatusBar style="light" />
    </View>
  );
}
