import planFile from "@/plans/plan-2026-12-29.json";
import { persistor, store } from "@/store/store";
import {
  editWorkoutSets,
  replaceWorkouts,
  resetWorkoutSets,
  setSwapped,
} from "@/store/workoutPlan/workoutSlice";
import { createBackup, parseBackup } from "@/utils/backup";
import { buildPlanWorkouts, parsePlan } from "@/utils/plan";
import { activeWorkout } from "@/utils/swap";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

afterAll(() => persistor.pause());

const squat = () => store.getState().workout[0];
const history = () =>
  store
    .getState()
    .history.entries.map((e) => [e.name, e.sets.map((s) => s.reps).join("/")]);
const swapTo = (swapped: boolean) =>
  store.dispatch(setSwapped({ workoutId: squat().id, swapped }));
// Ticks the first set of whichever exercise is showing.
const tickFirst = (reps: string, done = true) => {
  const { id, sets, swapped } = activeWorkout(squat());
  store.dispatch(
    editWorkoutSets({
      workoutId: id,
      swapped,
      sets: sets.map((set, i) =>
        i === 0 ? { ...set, reps, weight: "20", done } : set,
      ),
    }),
  );
};

beforeEach(() => {
  store.dispatch(
    replaceWorkouts(buildPlanWorkouts(parsePlan(JSON.stringify(planFile)), "p")),
  );
});

test("every exercise in the plan has a stand-in with its own sets", () => {
  const plan = store.getState().workout;
  expect(plan.every((w) => w.swap?.name && w.swap.sets.length === 3)).toBe(true);
  const ids = plan.flatMap((w) => [...w.sets, ...w.swap!.sets].map((s) => s.id));
  expect(new Set(ids).size).toBe(120);
  expect(plan[1].swap).toMatchObject({
    name: "Straight-Arm Pulldown",
    target: "3 x 8-12, 12/12/12 at 11.25 kg",
  });
});

test("sets done before and after a swap are both kept, then the day resets", () => {
  tickFirst("8");
  swapTo(true);
  expect(activeWorkout(squat())).toMatchObject({ name: "Leg Press" });
  expect(activeWorkout(squat()).sets.some((s) => s.done)).toBe(false);
  tickFirst("12");
  expect(history()).toEqual([
    ["Barbell Squat", "8"],
    ["Leg Press", "12"],
  ]);

  // A late save from the squat's boxes must not land in the leg press.
  store.dispatch(
    editWorkoutSets({ workoutId: squat().id, sets: squat().sets }),
  );
  expect(squat().swap!.sets[0].reps).toBe("12");

  store.dispatch(resetWorkoutSets());
  expect(activeWorkout(squat()).name).toBe("Barbell Squat");
  expect([...squat().sets, ...squat().swap!.sets].some((s) => s.done)).toBe(
    false,
  );
  expect(squat().swap!.sets[0]).toMatchObject({ reps: "12", weight: "20" });
  expect(history()).toHaveLength(2);
});

test("a stand-in without a target never shows the original's", () => {
  const swap = JSON.parse(JSON.stringify({ ...squat().swap, target: undefined }));
  const active = activeWorkout({ ...squat(), swap, swapped: true });
  expect(active.target).toBeUndefined();
});

test("a swap survives backup and restore, and damaged ones are rejected", () => {
  swapTo(true);
  const text = createBackup(store.getState());
  expect(parseBackup(text).data.workout[0]).toEqual(squat());

  const broken = JSON.parse(text);
  broken.data.workout[0].swap = { name: "Leg Press" };
  expect(() => parseBackup(JSON.stringify(broken))).toThrow(/damaged/);
});

test("a plan's stand-in can have its own sets, and mistakes say where", () => {
  const plan = JSON.parse(JSON.stringify(planFile));
  const exercise = plan.days[0].exercises[0];
  exercise.swap = { name: "Leg Press", sets: 2, reps: "10-15", weight: 60 };
  expect(
    buildPlanWorkouts(parsePlan(JSON.stringify(plan)), "p")[0].swap,
  ).toMatchObject({ target: "2 x 10-15", sets: [{ weight: "60" }, {}] });

  exercise.swap = { weight: 60 };
  expect(() => parsePlan(JSON.stringify(plan))).toThrow(
    /Monday, exercise 1 \(Barbell Squat\), swap has no "name"/,
  );
  exercise.swap = "Leg Press";
  expect(() => parsePlan(JSON.stringify(plan))).toThrow(/swap isn't written/);
});
