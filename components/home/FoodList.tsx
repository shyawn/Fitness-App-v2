import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";

const FoodList = ({ date }: { date: string }) => {
  const router = useRouter();
  const allFoods = useSelector((state: RootState) => state.daily.foods);
  const foods = allFoods.filter((food) => food.date === date);

  return (
    <View style={styles.container}>
      <View className="flex-row items-center justify-between">
        <Text style={[Typography.largeBody, styles.title]}>Food</Text>
        <TouchableOpacity
          className="flex-row items-center gap-1 bg-[#404040] rounded-full px-3 py-2"
          onPress={() => router.push({ pathname: "/addFood", params: { date } })}
        >
          <Ionicons name="add" color="white" size={16} />
          <Text className="text-xs text-white">Add food</Text>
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

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e6e6e6",
  },
  title: {
    fontWeight: 600,
  },
  muted: {
    color: "#636363",
  },
});

export default FoodList;
