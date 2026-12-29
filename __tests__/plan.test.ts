import planFile from "@/plans/plan-2026-12-29.json";
import { persistor, store } from "@/store/store";
import {
  addWorkout,
  editWorkoutSets,
  replaceWorkouts,
} from "@/store/workoutPlan/workoutSlice";
import { createBackup, parseBackup } from "@/utils/backup";
import { buildPlanWorkouts as build, parsePlan } from "@/utils/plan";

const planText = JSON.stringify(planFile);
const buildPlanWorkouts = (idPrefix: string) =>
  build(parsePlan(planText), idPrefix);

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

afterAll(() => persistor.pause());

test("the plan has 60 blank-rep sets and valid superset pairs", () => {
  const plan = buildPlanWorkouts("p");
  const sets = plan.flatMap((workout) => workout.sets);
  expect(plan).toHaveLength(20);
  expect(sets).toHaveLength(60);
  expect(new Set(sets.map((set) => set.id)).size).toBe(60);
  expect(sets.every((set) => set.reps === "" && !set.done)).toBe(true);

  plan.forEach((workout, idx) => {
    if (!workout.supersetGroup) return;
    const pair = plan.filter(
      (other) =>
        other.day === workout.day &&
        other.supersetGroup === workout.supersetGroup,
    );
    expect(pair).toHaveLength(2);
    expect(pair[0].restSeconds).toBe(pair[1].restSeconds);
    expect([plan[idx - 1], plan[idx + 1]]).toContain(
      pair.find((other) => other !== workout),
    );
  });
});

test("loading replaces every exercise but keeps what was done, even twice in a day", () => {
  const done = { id: "s", reps: "8", weight: "20", done: true };
  // Ticked before the app kept history, so not recorded yet.
  store.dispatch(
    addWorkout({ id: "old", name: "Old Lift", day: "Friday", sets: [done] }),
  );
  store.dispatch(replaceWorkouts(buildPlanWorkouts("first")));
  expect(store.getState().workout.map((w) => w.name)).not.toContain("Old Lift");
  expect(store.getState().history.entries.map((e) => e.name)).toEqual([
    "Old Lift",
  ]);

  const [squat] = store.getState().workout;
  const tick = (workoutId: string, reps: string) =>
    store.dispatch(
      editWorkoutSets({ workoutId, sets: [{ ...done, reps }] }),
    );
  tick(squat.id, "7");
  store.dispatch(replaceWorkouts(buildPlanWorkouts("second")));
  tick(store.getState().workout[0].id, "6");
  expect(
    store.getState().history.entries.map((e) => e.sets[0].reps),
  ).toEqual(["8", "7", "6"]);
});

test("accepts ``` fences, any letter case for days, and only the needed fields", () => {
  const plan = parsePlan(`\`\`\`json
{"app":"fitness-app-v2","type":"plan","version":1,
 "days":[{"day":"friday","exercises":[{"name":"Plank","sets":2,"reps":"30"}]}]}
\`\`\``);
  expect(build(plan, "p")).toMatchObject([
    { name: "Plank", day: "Friday", target: "2 x 30", supersetGroup: null },
  ]);
});

describe("explains what is wrong", () => {
  const edit = (change: (plan: any) => void) => () => {
    const plan = JSON.parse(planText);
    change(plan);
    return JSON.stringify(plan);
  };
  const squat = (plan: any) => plan.days[0].exercises[0];

  test.each<[string, () => string, RegExp]>([
    ["cut-off text", () => planText.slice(0, -20), /part of it is missing/],
    ["empty clipboard", () => "", /isn't a plan/],
    ["a backup", () => createBackup(store.getState()), /is a backup/],
    ["a newer version", edit((p) => (p.version = 2)), /newer version/],
    ["a short day name", edit((p) => (p.days[0].day = "Mon")), /Day 1/],
    ["a repeated day", edit((p) => (p.days[1].day = "Monday")), /Monday.*twice/],
    ["no name", edit((p) => delete squat(p).name), /Monday, exercise 1 has no/],
    ["sets as text", edit((p) => (squat(p).sets = "3")), /Barbell Squat.*"sets"/],
    ["zero weight", edit((p) => (squat(p).weight = 0)), /"weight"/],
    ["weight as text", edit((p) => (squat(p).weight = "20 kg")), /"weight"/],
    ["rest in words", edit((p) => (squat(p).restSeconds = "3 min")), /"restSeconds"/],
    ["a lone superset", edit((p) => (squat(p).superset = "C")), /superset C/],
  ])("%s", (_name, makeText, message) => {
    expect(() => parsePlan(makeText())).toThrow(message);
  });

  test("a plan opened in Backup & Restore", () => {
    expect(() => parseBackup(planText)).toThrow(/is a plan/);
  });
});
