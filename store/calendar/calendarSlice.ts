import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { toDateKey } from "@/utils/daily";
import { weekOf } from "@/utils/calendar";

// Shared by every screen with a week strip, so they always show the same thing.
// Dates are yyyy-MM-dd.
const on = (day: string) => ({ selectedDay: day, week: weekOf(day) });

const calendarSlice = createSlice({
  name: "calendar",
  initialState: () => on(toDateKey(new Date())),
  reducers: {
    // Also brings the day's week into view.
    selectDay: (_, action: PayloadAction<string>) => on(action.payload),
    // Swiping: the picked day stays as it is.
    showWeek: (state, action: PayloadAction<string>) => {
      state.week = action.payload;
    },
  },
});

export const { selectDay, showWeek } = calendarSlice.actions;
export default calendarSlice.reducer;
