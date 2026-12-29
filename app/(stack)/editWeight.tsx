import { themed } from "@/constants/theme";
import React, { useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import { REGEX } from "@/constants/regex";
import { Typography } from "@/constants/typography";
import { recordWeight } from "@/store/daily/dailySlice";
import { updateHeightWeight } from "@/store/profile/profileSlice";
import { RootState } from "@/store/store";
import { toDateKey } from "@/utils/daily";

// Edits today's weight, or the goal with ?type=goal.
export default function EditWeight() {
  const styles = useStyles();
  const router = useRouter();
  const dispatch = useDispatch();
  const isGoal = useLocalSearchParams().type === "goal";
  const { currentWeight, weightGoal } = useSelector(
    (state: RootState) => state.profile,
  );
  const [text, setText] = useState(String(isGoal ? weightGoal : currentWeight));

  const amount = Number(text);
  const isValid = amount >= 20 && amount <= 400;

  const handleSave = () => {
    dispatch(
      updateHeightWeight({
        type: isGoal ? "weightGoal" : "currentWeight",
        amount,
      }),
    );
    if (!isGoal) {
      dispatch(recordWeight({ date: toDateKey(new Date()), weight: amount }));
    }
    router.back();
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>
          {isGoal ? "Goal Weight" : "Current Weight"}
        </Text>

        <View className="mt-10 gap-4">
          <Text style={Typography.body}>
            {isGoal
              ? "The weight you want to reach, in kg."
              : "Your weight today, in kg. Each day's weight is saved."}
          </Text>
          <TextInput
            style={styles.input}
            accessibilityLabel="Weight in kg"
            keyboardType="decimal-pad"
            autoFocus
            selectTextOnFocus
            value={text}
            onChangeText={(value) => {
              if (value === "" || REGEX.DECIMAL.test(value)) setText(value);
            }}
          />
          <BaseButton text="Save" disabled={!isValid} onPress={handleSave} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  input: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 8,
    padding: 12,
    fontSize: 20,
    textAlign: "center",
    color: c.ink,
  },
}));
