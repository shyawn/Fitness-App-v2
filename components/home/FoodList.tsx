import { themed, useColors } from "@/constants/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";
import { Text } from "@/components/common/AppText";
import { useSelector } from "react-redux";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";

const FoodList = ({ date }: { date: string }) => {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const allFoods = useSelector((state: RootState) => state.daily.foods);
  const foods = allFoods.filter((food) => food.date === date);

  return (
    <View style={styles.container}>
      <View className="flex-row items-center justify-between">
        <Text style={[Typography.largeBody, styles.title]}>Food</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add food"
          hitSlop={8}
          className="w-9 h-9 items-center justify-center bg-accent rounded-full"
          onPress={() => router.push({ pathname: "/addFood", params: { date } })}
        >
          <Ionicons name="add" color={colors.onAccent} size={22} />
        </TouchableOpacity>
      </View>

      {foods.length === 0 && (
        <Text className="mt-2" style={[Typography.body, styles.muted]}>
          Nothing added for this day.
        </Text>
      )}
      {foods.map((food) => (
        <TouchableOpacity
          key={food.id}
          className="flex-row items-center justify-between gap-3 pt-3"
          onPress={() =>
            router.push({ pathname: "/addFood", params: { date, id: food.id } })
          }
        >
          <View className="flex-1">
            <Text style={Typography.body}>{food.name}</Text>
            <Text style={[Typography.smallBody, styles.muted]}>
              Protein {food.protein}g · Carbs {food.carbs}g · Fats {food.fats}g
            </Text>
          </View>
          <Text style={Typography.body}>{food.calories} kcal</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const useStyles = themed((c) => ({
  container: {
    backgroundColor: c.card,
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
  },
  title: {
    fontWeight: 600,
  },
  muted: {
    color: c.muted,
  },
}));

export default FoodList;
