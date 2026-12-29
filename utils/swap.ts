import { Workout } from "@/types";

// The exercise as it is being done right now: the stand-in while swapped.
export const activeWorkout = (workout: Workout): Workout =>
  workout.swapped && workout.swap
    ? // Saving drops an undefined target, so set it or the original's shows.
      { ...workout, ...workout.swap, target: workout.swap.target }
    : workout;

// The exercise and its stand-in as separate workouts. If some sets were done
// before swapping, both belong in history, each under its own name.
export const splitSwap = (workout: Workout): Workout[] =>
  workout.swap
    ? [workout, { ...workout, ...workout.swap, id: `${workout.id}-swap` }]
    : [workout];
