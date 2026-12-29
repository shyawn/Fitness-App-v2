import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface HydrationState {
  servingAmt: number;
}

const initialState: HydrationState = {
  servingAmt: 250,
};

const hydrationSlice = createSlice({
  name: "macros",
  initialState,
  reducers: {
    updateServingAmt: (state, action: PayloadAction<number>) => {
      state.servingAmt = action.payload;
    },
  },
});

export const { updateServingAmt } = hydrationSlice.actions;
export default hydrationSlice.reducer;
