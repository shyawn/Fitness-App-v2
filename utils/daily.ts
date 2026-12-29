import { format, parseISO } from "date-fns";
import type { FoodEntry } from "@/store/daily/dailySlice";

export const toDateKey = (date: Date | string) =>
  format(typeof date === "string" ? parseISO(date) : date, "yyyy-MM-dd");

// One decimal at most: 0.1 + 0.2 would otherwise show as 0.30000000000000004.
const round = (value: number) => Math.round(value * 10) / 10;

export const foodTotals = (foods: FoodEntry[], date: string) => {
  const total = (key: "calories" | "protein" | "carbs" | "fats") =>
    round(
      foods
        .filter((food) => food.date === date)
        .reduce((sum, food) => sum + food[key], 0),
    );
  return {
    calories: total("calories"),
    protein: total("protein"),
    carbs: total("carbs"),
    fats: total("fats"),
  };
};

export const goalPercent = (goal: number, eaten: number) =>
  goal > 0 ? Math.min(100, (eaten / goal) * 100) : 0;

// { amount: 40, label: "left" }, or "over" once the goal is passed.
export const goalLeft = (goal: number, eaten: number) => ({
  amount: round(Math.abs(goal - eaten)),
  label: eaten > goal ? "over" : "left",
});
