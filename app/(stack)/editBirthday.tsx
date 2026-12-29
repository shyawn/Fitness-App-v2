import { useColors } from "@/constants/theme";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/common/AppText";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import { Typography } from "@/constants/typography";
import { DatePicker } from "@quidone/react-native-wheel-picker";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRouter } from "expo-router";
import { updateDob } from "@/store/profile/profileSlice";
import { format } from "date-fns";

export default function EditBirthday() {
  const colors = useColors();
  const { dob } = useSelector((state: RootState) => state.profile);

  const [adjustedDob, setAdjustedDob] = useState(
    dob !== "" ? dob : format(new Date(), "yyyy-MM-dd"),
  );

  const dispatch = useDispatch();
  const router = useRouter();

  const handleSave = () => {
    dispatch(updateDob(adjustedDob));
    router.back();
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />

        <Text style={[Typography.subheader, styles.header]}>Set Birthday</Text>

        <View className="flex-1 justify-center items-center">
          <DatePicker
            visibleItemCount={7}
            itemTextStyle={[
              Typography.subheader,
              styles.wheelItem,
              { color: colors.ink },
            ]}
            overlayItemStyle={{ backgroundColor: colors.ink, opacity: 0.08 }}
            date={adjustedDob}
            onDateChanged={({ date }) => setAdjustedDob(date)}
            enableScrollByTapOnItem={true}
          />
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
  wheelItem: {
    marginTop: 5,
  },
});
