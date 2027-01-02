import { HistoryEntry, Workout } from "@/types";
import { previousSets } from "@/utils/history";
import { isRoundDone } from "@/utils/superset";

const entry = (date: string, name: string, reps: string): HistoryEntry => ({
  date,
  workoutId: `${date}-${name}`, // a new id each time, as after loading a plan
  name,
  sets: [{ id: "a", reps, weight: "20" }],
});

test("PREV is the latest earlier session, matched by name", () => {
  const entries = [
    entry("2026-12-31", "Leg Press", "12"),
    entry("2026-12-29", "Leg Press", "9"),
    entry("2027-01-02", "Leg Press", "5"),
    entry("2027-01-01", "Leg Curl", "7"),
  ];
  const reps = (name: string, session: string) =>
    previousSets(entries, name, session).map((set) => set.reps);

  expect(reps("leg press ", "2027-01-02")).toEqual(["12"]); // not today's 5
  expect(reps("Leg Press", "2027-01-04")).toEqual(["5"]);
  expect(reps("Leg Press", "2026-12-29")).toEqual([]);
  expect(reps("Squat", "2027-01-02")).toEqual([]);
});

const workout = (
  id: string,
  done: boolean[],
  extra: Partial<Workout> = {},
): Workout => ({
  id,
  name: id,
  day: "Monday",
  supersetGroup: "A",
  sets: done.map((d, i) => ({ id: `${id}${i}`, reps: "8", weight: "20", done: d })),
  ...extra,
});

test("a superset rests only once both exercises have done the set", () => {
  const row = workout("row", [true, true, true]);
  const press = workout("press", [true, false]);
  const list = [row, press];
  expect(isRoundDone(list, row, 0)).toBe(true);
  expect(isRoundDone(list, row, 1)).toBe(false);
  expect(isRoundDone(list, row, 2)).toBe(true); // press has no third set

  // Same letter on another day isn't the same superset.
  const thursday = workout("curl", [false], { day: "Thursday" });
  expect(isRoundDone([row, press, thursday], row, 0)).toBe(true);
  expect(
    isRoundDone(list, workout("solo", [true], { supersetGroup: null }), 0),
  ).toBe(true);
});

test("a swapped superset partner is judged by its stand-in's sets", () => {
  const row = workout("row", [true]);
  const swap = { name: "Dip", target: undefined, sets: workout("dip", [true]).sets };
  expect(isRoundDone([row, workout("press", [false], { swap })], row, 0)).toBe(false);
  expect(
    isRoundDone([row, workout("press", [false], { swap, swapped: true })], row, 0),
  ).toBe(true);
});
