import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Theme } from "@/constants/theme";

const initialState: { theme: Theme } = { theme: "dark" };

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
  },
});

export const { setTheme } = settingsSlice.actions;
export default settingsSlice.reducer;
