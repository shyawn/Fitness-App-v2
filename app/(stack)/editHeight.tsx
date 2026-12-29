import { useColors } from "@/constants/theme";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/common/AppText";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import { Typography } from "@/constants/typography";
import WheelPicker from "@quidone/react-native-wheel-picker";
import { heightRange } from "@/utils";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { updateHeightWeight } from "@/store/profile/profileSlice";
import { useRouter } from "expo-router";

export default function EditHeight() {
  const colors = useColors();
  const { height } = useSelector((state: RootState) => state.profile);
  const [adjustedHeight, setAdjustedHeight] = useState(height);

  const heightData = heightRange();
  const dispatch = useDispatch();
  const router = useRouter();

  const handleSave = () => {
    dispatch(updateHeightWeight({ type: "height", amount: adjustedHeight }));
    router.back();
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />

        <Text style={[Typography.subheader, styles.header]}>
          Set Height
        </Text>

        <View className="flex flex-1 flex-row items-center justify-center gap-10">
          <View className="items-center">
            <Text style={[Typography.largeBody, styles.subheader]}>Height</Text>
            <WheelPicker
              style={{ alignSelf: "center", marginTop: 32 }}
              width={120}
              itemHeight={40}
              visibleItemCount={7}
              itemTextStyle={[
                Typography.subheader,
                styles.wheelItem,
                { color: colors.ink },
              ]}
              overlayItemStyle={{ backgroundColor: colors.ink, opacity: 0.08 }}
              data={heightData}
              value={adjustedHeight}
              onValueChanged={({ item: { value } }) => setAdjustedHeight(value)}
              enableScrollByTapOnItem={true}
            />
          </View>
        </View>

        <View className="absolute bottom-5 left-6 right-6">
          <BaseButton text="Save" onPress={handleSave} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  subheader: {
    fontSize: 18,
    fontWeight: 600,
  },
  wheelItem: {
    marginTop: 5,
  },
});
