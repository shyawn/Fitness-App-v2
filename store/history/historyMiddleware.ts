import { isAnyOf, Middleware } from "@reduxjs/toolkit";
import { format, parseISO } from "date-fns";
import {
  editWorkoutSets,
  replaceWorkouts,
  resetWorkoutSets,
  storeEditWorkout,
} from "../workoutPlan/workoutSlice";
import { recordWorkout } from "./historySlice";
import { splitSwap } from "@/utils/swap";
import type { AppState } from "../store";

// Ticks belong to the day of the last reset, not to the clock. This keeps a
// workout that runs past midnight on the day it started.
const sessionDate = ({ reset }: AppState) =>
  format(
    reset.lastResetDate ? parseISO(reset.lastResetDate) : new Date(),
    "yyyy-MM-dd",
  );

const clearsTicks = isAnyOf(resetWorkoutSets, replaceWorkouts);
const isSetEdit = isAnyOf(editWorkoutSets, storeEditWorkout);

export const historyMiddleware: Middleware<{}, AppState> =
  ({ dispatch, getState }) =>
  (next) =>
  (action) => {
    // Last chance to save ticks before they are cleared. This also picks up
    // sets that were ticked before the app kept history.
    if (clearsTicks(action)) {
      const state = getState();
      state.workout
        .flatMap(splitSwap)
        .filter((workout) => workout.sets.some((set) => set.done))
        .forEach((workout) =>
          dispatch(recordWorkout({ date: sessionDate(state), workout })),
        );
    }

    const result = next(action);

    if (isSetEdit(action)) {
      const id = editWorkoutSets.match(action)
        ? action.payload.workoutId
        : action.payload.id;
      const state = getState();
      const workout = state.workout.find((item) => item.id === id);
      if (workout) {
        const date = sessionDate(state);
        splitSwap(workout).forEach((item) =>
          dispatch(recordWorkout({ date, workout: item })),
        );
      }
    }

    return result;
  };
