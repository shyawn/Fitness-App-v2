import React from "react";
import { TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { format, parseISO } from "date-fns";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { useColors } from "@/constants/theme";
import { addWater } from "@/store/daily/dailySlice";
import { RootState } from "@/store/store";
import { toDateKey } from "@/utils/daily";
import { Text } from "./AppText";

// What the plus button in the tab bar opens.
const QuickAdd = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const colors = useColors();
  const servingAmt = useSelector(
    (state: RootState) => state.hydration.servingAmt,
  );
  const date = useSelector((state: RootState) => state.calendar.selectedDay);
  const day =
    date === toDateKey(new Date())
      ? "today"
      : format(parseISO(date), "EEE d MMM");

  const actions = [
    {
      icon: "restaurant-outline",
      title: "Food",
      detail: `Add a meal for ${day}`,
      onPress: () => router.push({ pathname: "/addFood", params: { date } }),
    },
    {
      icon: "water-outline",
      title: "Water",
      detail: `Add ${servingAmt} ml for ${day}`,
      onPress: () => dispatch(addWater({ date, amount: servingAmt })),
    },
    {
      icon: "scale-outline",
      title: "Weight",
      detail: "Save your weight for today",
      onPress: () => router.push("/editWeight"),
    },
    {
      icon: "barbell-outline",
      title: "Exercise",
      detail: "Add an exercise to your plan",
      onPress: () => router.push("/editWorkout"),
    },
  ] as const;

  return (
    <View className="pb-8">
      <Text className="text-[20px] font-semibold mb-2">Add</Text>
      {actions.map(({ icon, title, detail, onPress }) => (
        <TouchableOpacity
          key={title}
          accessibilityRole="button"
          className="flex-row items-center gap-4 py-3"
          onPress={() => {
            onClose();
            onPress();
          }}
        >
          <View className="w-11 h-11 rounded-full bg-raised items-center justify-center">
            <Ionicons name={icon} size={20} color={colors.accentInk} />
          </View>
          <View className="flex-1">
            <Text className="text-[16px] font-medium">{title}</Text>
            <Text className="text-[13px] text-muted">{detail}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default QuickAdd;
