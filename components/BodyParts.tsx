import { FlatList, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/common/AppText";
import React from "react";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { TAB_BAR_SPACE } from "@/components/common/TabBar";
import { bodyParts } from "@/constants";
import { LinearGradient } from "expo-linear-gradient";
import { Router, useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ExerciseType } from "@/types";

export default function BodyParts({ header }: { header: React.ReactElement }) {
  const router = useRouter();
  return (
    <FlatList
      className="flex-1"
      ListHeaderComponent={
        <>
          {header}
          <Text
            style={{ fontSize: hp(3) }}
            className="mx-4 font-semibold text-ink pb-2"
          >
            Exercises
          </Text>
        </>
      }
      data={bodyParts}
      numColumns={2}
      keyExtractor={(item) => item.name}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      columnWrapperStyle={{
        justifyContent: "space-between",
        marginHorizontal: 16,
      }}
      renderItem={({ item, index }) => (
        <BodyPartCard router={router} index={index} item={item} />
      )}
    />
  );
}

const BodyPartCard = ({
  item,
  router,
  index,
}: {
  item: ExerciseType;
  router: Router;
  index: number;
}) => {
  return (
    <Animated.View
      entering={FadeInDown.duration(400)
        .delay(index * 60)
        .springify()}
    >
      <TouchableOpacity
        style={{ width: wp(44), height: wp(52) }}
        onPress={() => router.push({ pathname: "/exercises", params: item })}
        className="flex justify-end p-4 mb-4 overflow-hidden"
      >
        <Image
          source={item.image}
          resizeMode="cover"
          style={{ width: wp(44), height: wp(52) }}
          className="rounded-[10px] absolute"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.9)"]}
          style={{ width: wp(44), height: hp(15), borderRadius: 10 }}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="absolute bottom-0"
        />
        <Text
          style={{ fontSize: hp(2.3) }}
          className="text-white font-semibold text-center tracking-wide capitalize"
        >
          {item?.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};
