export type WorkoutSetType = {
  id: string;
  reps: string;
  weight: string;
  done: boolean;
};

export type Workout = {
  id: string;
  name: string;
  day: string;
  sets: WorkoutSetType[];
  remarks?: string;
  priority?: boolean;
  target?: string; // what to aim for next, e.g. "3 x 5-8, next 8/7/6 at 20 kg"
  restSeconds?: number;
  muscleGroup?: string;
  supersetGroup?: string | null;
  swap?: SwapExercise;
  swapped?: boolean; // doing the stand-in today; the daily reset clears it
};

// A stand-in for an exercise. It has its own sets, so swapping back and forth
// never mixes the two.
export type SwapExercise = {
  name: string;
  target: string | undefined;
  sets: WorkoutSetType[];
};

export type HistorySet = Pick<WorkoutSetType, "id" | "reps" | "weight">;

// What was done for one exercise on one day.
export type HistoryEntry = {
  date: string; // yyyy-MM-dd, local time
  workoutId: string;
  name: string;
  sets: HistorySet[];
};

export type ExerciseType = {
  name: string;
  image: any;
};

export type BodyPartExercise = {
  bodyPart: string;
  equipment: string;
  gifUrl: string;
  id: string;
  instructions: string[] | string;
  name: string;
  secondaryMuscles: string[] | string;
  target: string;
};

export type GenderType = "Male" | "Female" | "Other" | "";

export type ProgramExercise = {
  day: number;
  order: number;
  name: string;
  sets: number;
  reps: number;
  muscleGroup: string;
  priority: boolean;
  supersetGroup: string | null;
  restSeconds: number;
  notes: string;
};
