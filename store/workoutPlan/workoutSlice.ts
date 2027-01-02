import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { Workout, WorkoutSetType } from "@/types";

const initialState: Workout[] = [];

const workoutSlice = createSlice({
  name: "workout",
  initialState,
  reducers: {
    addWorkout: (state, action: PayloadAction<Workout>) => {
      state.push(action.payload);
    },
    deleteWorkout: (state, action: PayloadAction<Workout>) => {
      return state.filter((item) => item.id !== action.payload.id);
    },
    storeEditWorkout: (state, action: PayloadAction<Workout>) => {
      const index = state.findIndex((item) => item.id === action.payload.id);
      if (index !== -1) {
        state[index] = action.payload;
      }
    },
    setWorkoutOrder: (state, action: PayloadAction<Workout[]>) => {
      return action.payload;
    },
    replaceWorkouts: (state, action: PayloadAction<Workout[]>) => {
      return action.payload;
    },
    editWorkoutSets: (
      state,
      action: PayloadAction<{
        workoutId: string;
        sets: WorkoutSetType[];
        swapped?: boolean; // the sets belong to the stand-in
      }>,
    ) => {
      const { workoutId, sets, swapped } = action.payload;
      const index = state.findIndex((workout) => workout.id === workoutId);
      if (index !== -1) {
        const { swap } = state[index];
        if (!swapped) state[index].sets = sets;
        else if (swap) swap.sets = sets;
      }
    },
    setSwapped: (
      state,
      action: PayloadAction<{ workoutId: string; swapped: boolean }>,
    ) => {
      const { workoutId, swapped } = action.payload;
      const workout = state.find((item) => item.id === workoutId);
      if (workout?.swap) workout.swapped = swapped;
    },
    resetWorkoutSets: (state) => {
      state.forEach((workout) => {
        workout.swapped = false;
        [...workout.sets, ...(workout.swap?.sets ?? [])].forEach((set) => {
          set.done = false;
          // Blank, so reps are always what was done today. The workout screen
          // shows last time's numbers from history.
          set.reps = "";
        });
      });
    },
    setSupersetGroup: (
      state,
      action: PayloadAction<{
        workoutId: string;
        supersetGroup: string | null;
      }>,
    ) => {
      const { workoutId, supersetGroup } = action.payload;
      const index = state.findIndex((item) => item.id === workoutId);
      if (index !== -1) {
        state[index].supersetGroup = supersetGroup;
      }
    },
  },
});

export const {
  addWorkout,
  deleteWorkout,
  storeEditWorkout,
  setWorkoutOrder,
  replaceWorkouts,
  editWorkoutSets,
  setSwapped,
  resetWorkoutSets,
  setSupersetGroup,
} = workoutSlice.actions;
export default workoutSlice.reducer;
