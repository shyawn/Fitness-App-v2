import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { restoreBackup } from "../restore";

export type FoodEntry = {
  id: string;
  date: string; // yyyy-MM-dd, local time
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

// Everything here is kept by day (yyyy-MM-dd, local time) and never reset, so
// it can be charted later.
export interface DailyState {
  foods: FoodEntry[];
  water: Record<string, number>; // ml drunk that day
  weight: Record<string, number>; // kg, the last weight saved that day
}

const initialState: DailyState = { foods: [], water: {}, weight: {} };

const dailySlice = createSlice({
  name: "daily",
  initialState,
  reducers: {
    // Adds a food, or replaces the one with the same id.
    saveFood: (state, action: PayloadAction<FoodEntry>) => {
      const index = state.foods.findIndex(
        (food) => food.id === action.payload.id,
      );
      if (index === -1) state.foods.push(action.payload);
      else state.foods[index] = action.payload;
    },
    deleteFood: (state, action: PayloadAction<string>) => {
      state.foods = state.foods.filter((food) => food.id !== action.payload);
    },
    addWater: (
      state,
      action: PayloadAction<{ date: string; amount: number }>,
    ) => {
      const { date, amount } = action.payload;
      state.water[date] = Math.max(0, (state.water[date] ?? 0) + amount);
    },
    recordWeight: (
      state,
      action: PayloadAction<{ date: string; weight: number }>,
    ) => {
      state.weight[action.payload.date] = action.payload.weight;
    },
  },
  extraReducers: (builder) => {
    // Older backups don't have these records, so the current ones are kept.
    builder.addCase(restoreBackup, (state, action) => {
      const { daily } = action.payload;
      if (daily) Object.assign(state, daily);
    });
  },
});

export const { saveFood, deleteFood, addWater, recordWeight } =
  dailySlice.actions;
export default dailySlice.reducer;
