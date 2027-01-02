import { Workout } from "@/types";
import { activeWorkout } from "./swap";

export const inSameSuperset = (a?: Workout, b?: Workout) =>
  !!a?.supersetGroup && a.supersetGroup === b?.supersetGroup && a.day === b.day;

// True once every other exercise in the superset has also done this set, or
// has fewer sets. Always true outside a superset.
export const isRoundDone = (
  workouts: Workout[],
  workout: Workout,
  setIndex: number,
) =>
  workouts
    .filter((other) => other.id !== workout.id && inSameSuperset(other, workout))
    .every((other) => activeWorkout(other).sets[setIndex]?.done ?? true);
