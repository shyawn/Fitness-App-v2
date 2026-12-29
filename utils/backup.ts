import type { DailyState } from "@/store/daily/dailySlice";
import type { HistoryState } from "@/store/history/historySlice";
import type { AppState } from "@/store/store";

const BACKUP_APP = "fitness-app-v2";
const BACKUP_VERSION = 3; // 2 added history, 3 added daily records

// restTimer and schedule (the selected day) are temporary, so they're left out.
const BACKUP_KEYS = [
  "workout",
  "macros",
  "hydration",
  "profile",
  "reset",
] as const;

export type BackupData = Pick<AppState, (typeof BACKUP_KEYS)[number]> & {
  history?: HistoryState; // missing in version 1 files
  daily?: DailyState; // missing before version 3
};

export type Backup = {
  app: string;
  version: number;
  createdAt: string;
  data: BackupData;
};

export const createBackup = (state: AppState, now = new Date()): string => {
  const { workout, macros, hydration, profile, reset, history, daily } = state;
  const backup: Backup = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    createdAt: now.toISOString(),
    data: {
      workout,
      macros,
      hydration,
      profile,
      reset,
      history: { entries: history.entries },
      daily: { foods: daily.foods, water: daily.water, weight: daily.weight },
    },
  };
  return JSON.stringify(backup, null, 2);
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isSet = (value: unknown) =>
  isObject(value) &&
  typeof value.id === "string" &&
  typeof value.reps === "string" &&
  typeof value.weight === "string" &&
  typeof value.done === "boolean";

const isWorkout = (value: unknown) =>
  isObject(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.day === "string" &&
  Array.isArray(value.sets) &&
  value.sets.every(isSet) &&
  (value.swap === undefined ||
    (isObject(value.swap) &&
      typeof value.swap.name === "string" &&
      Array.isArray(value.swap.sets) &&
      value.swap.sets.every(isSet)));

const isHistory = (value: unknown) =>
  isObject(value) &&
  Array.isArray(value.entries) &&
  value.entries.every(
    (entry) =>
      isObject(entry) &&
      isDateKey(entry.date) &&
      typeof entry.workoutId === "string" &&
      typeof entry.name === "string" &&
      Array.isArray(entry.sets) &&
      entry.sets.every(
        (set) =>
          isObject(set) &&
          typeof set.id === "string" &&
          typeof set.reps === "string" &&
          typeof set.weight === "string",
      ),
  );

const isDateKey = (value: unknown) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const isAmountByDate = (value: unknown) =>
  isObject(value) &&
  Object.entries(value).every(
    ([date, amount]) => isDateKey(date) && typeof amount === "number",
  );

const isDaily = (value: unknown) =>
  isObject(value) &&
  isAmountByDate(value.water) &&
  isAmountByDate(value.weight) &&
  Array.isArray(value.foods) &&
  value.foods.every(
    (food) =>
      isObject(food) &&
      typeof food.id === "string" &&
      typeof food.name === "string" &&
      isDateKey(food.date) &&
      ["calories", "protein", "carbs", "fats"].every(
        (key) => typeof food[key] === "number",
      ),
  );

// Restoring replaces everything, so a file that isn't clearly a complete
// backup is rejected before any existing data is touched.
export const parseBackup = (text: string): Backup => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This file isn't a backup, or it's damaged.");
  }

  if (!isObject(parsed) || parsed.app !== BACKUP_APP) {
    throw new Error("This file isn't a backup from this app.");
  }
  if (parsed.type === "plan") {
    throw new Error("This is a plan, not a backup. Use Load New Plan instead.");
  }
  if (typeof parsed.version !== "number" || parsed.version > BACKUP_VERSION) {
    throw new Error("This backup was made by a newer version of the app.");
  }

  const { data } = parsed;
  if (
    !isObject(data) ||
    !Array.isArray(data.workout) ||
    !data.workout.every(isWorkout) ||
    !BACKUP_KEYS.every((key) => key === "workout" || isObject(data[key])) ||
    !(isHistory(data.history) || (parsed.version === 1 && !data.history)) ||
    !(isDaily(data.daily) || (parsed.version < 3 && !data.daily)) ||
    typeof parsed.createdAt !== "string" ||
    Number.isNaN(Date.parse(parsed.createdAt))
  ) {
    throw new Error("This backup is incomplete or damaged.");
  }

  return parsed as Backup;
};
