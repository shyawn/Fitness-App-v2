import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type Macro = {
  goal: number;
};

export interface MacroState {
  calories: Macro;
  protein: Macro;
  carbs: Macro;
  fats: Macro;
}

const initialState: MacroState = {
  calories: {
    goal: 1500,
  },
  protein: {
    goal: 134,
  },
  carbs: {
    goal: 150,
  },
  fats: {
    goal: 42,
  },
};

const macroSlice = createSlice({
  name: "macros",
  initialState,
  reducers: {
    updateMacroGoal: (
      state,
      action: PayloadAction<{ type: keyof MacroState; amount: number }>
    ) => {
      state[action.payload.type].goal = action.payload.amount;
    },
  },
});

export const { updateMacroGoal } = macroSlice.actions;
export default macroSlice.reducer;
