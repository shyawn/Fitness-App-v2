import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { HistoryEntry, Workout } from "@/types";
import { restoreBackup } from "../restore";

export interface HistoryState {
  entries: HistoryEntry[];
}

const initialState: HistoryState = { entries: [] };

const historySlice = createSlice({
  name: "history",
  initialState,
  reducers: {
    // Makes the day's entry match the sets ticked right now, so correcting or
    // unticking a set corrects history too.
    recordWorkout: (
      state,
      action: PayloadAction<{ date: string; workout: Workout }>,
    ) => {
      const { date, workout } = action.payload;
      const sets = workout.sets
        .filter((set) => set.done && set.reps !== "")
        .map(({ id, reps, weight }) => ({ id, reps, weight }));
      const index = state.entries.findIndex(
        (entry) => entry.date === date && entry.workoutId === workout.id,
      );

      if (sets.length === 0) {
        if (index !== -1) state.entries.splice(index, 1);
        return;
      }

      const entry = { date, workoutId: workout.id, name: workout.name, sets };
      if (index === -1) state.entries.push(entry);
      else state.entries[index] = entry;
    },
  },
  extraReducers: (builder) => {
    // Backups made before history existed leave the current history alone.
    builder.addCase(restoreBackup, (state, action) => {
      if (action.payload.history) {
        state.entries = action.payload.history.entries;
      }
    });
  },
});

export const { recordWorkout } = historySlice.actions;
export default historySlice.reducer;
