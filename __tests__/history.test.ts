import { setLastResetDate } from "@/store/reset/resetSlice";
import { persistor, store } from "@/store/store";
import {
  addWorkout,
  editWorkoutSets,
  resetWorkoutSets,
} from "@/store/workoutPlan/workoutSlice";
import { WorkoutSetType } from "@/types";
import { groupByDate, groupSetsByWeight } from "@/utils/history";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const set = (id: string, reps: string, done: boolean, weight = "20") => ({
  id,
  reps,
  weight,
  done,
});
const squat = { id: "1", name: "Barbell Squat", day: "Tuesday", sets: [] };
const tick = (sets: WorkoutSetType[]) =>
  store.dispatch(editWorkoutSets({ workoutId: "1", sets }));
const history = () => store.getState().history.entries;
const setNow = (iso: string) => jest.setSystemTime(new Date(iso));

beforeAll(() => {
  jest.useFakeTimers({ doNotFake: ["setInterval", "setImmediate", "nextTick"] });
  setNow("2026-12-29T19:00:00");
  store.dispatch(setLastResetDate());
  store.dispatch(addWorkout(squat));
});
afterAll(() => {
  persistor.pause();
  jest.useRealTimers();
});

test("only ticked sets are recorded; corrections and unticks follow", () => {
  tick([set("a", "8", true), set("b", "7", false)]);
  expect(history()).toEqual([
    {
      date: "2026-12-29",
      workoutId: "1",
      name: "Barbell Squat",
      sets: [{ id: "a", reps: "8", weight: "20" }],
    },
  ]);

  tick([set("a", "9", true), set("b", "7", false)]);
  expect(history()[0].sets[0].reps).toBe("9");

  tick([set("a", "9", false), set("b", "7", false)]);
  expect(history()).toEqual([]);
});

test("the daily reset clears ticks but keeps history, and a new day adds to it", () => {
  tick([set("a", "8", true), set("b", "7", true)]);

  // Still the same session just after midnight, until the reset runs.
  setNow("2026-12-30T00:10:00");
  tick([set("a", "8", true), set("b", "7", true), set("c", "6", true)]);
  expect(history().map((entry) => entry.date)).toEqual(["2026-12-29"]);

  setNow("2027-01-05T19:00:00");
  store.dispatch(resetWorkoutSets());
  store.dispatch(setLastResetDate());
  expect(store.getState().workout[0].sets.some((s) => s.done)).toBe(false);
  expect(history()[0].sets.map((s) => s.reps)).toEqual(["8", "7", "6"]);

  tick([set("a", "10", true), set("b", "7", false), set("c", "6", false)]);
  expect(groupByDate(history()).map((s) => s.date)).toEqual([
    "2027-01-05",
    "2026-12-29",
  ]);
  expect(history()[0].sets).toHaveLength(3);
});

test("sets are grouped by weight in order", () => {
  expect(
    groupSetsByWeight([
      set("a", "9", true),
      set("b", "8", true),
      set("c", "7", true, "18"),
    ]),
  ).toEqual([
    { weight: "20", reps: "9/8" },
    { weight: "18", reps: "7" },
  ]);
});
