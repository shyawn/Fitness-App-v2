import { HistoryEntry } from "@/types";
import { filterByRange, groupByDate, sessionsToText } from "@/utils/history";

const entry = (
  date: string,
  name: string,
  sets: [reps: string, weight: string][],
): HistoryEntry => ({
  date,
  workoutId: name,
  name,
  sets: sets.map(([reps, weight], i) => ({ id: String(i), reps, weight })),
});

const sessions = groupByDate([
  entry("2026-12-28", "Leg Curl", [["12", "30"]]),
  entry("2026-12-31", "Flat DB Press", [["9", "18"], ["8", "18.0"], ["7", "18."]]),
  entry("2026-12-31", "Barbell Squat", [["8", "21.25"], ["7", "20"]]),
  entry("2027-01-02", "Bicep Curl", [["12", "8"]]),
]);

test("one session, with a line per weight", () => {
  expect(sessionsToText(filterByRange(sessions, "2026-12-31", "2026-12-31")))
    .toBe(`2026-12-31 Thu
Flat DB Press | 18 kg | 9/8/7
Barbell Squat | 21.25 kg | 8
Barbell Squat | 20 kg | 7`);
});

test("a range includes both ends, oldest first, across a year change", () => {
  const text = sessionsToText(filterByRange(sessions, "2026-12-31", "2027-01-02"));
  expect(text.split("\n\n").map((s) => s.split("\n")[0])).toEqual([
    "2026-12-31 Thu",
    "2027-01-02 Sat",
  ]);
});

test("a range with no sessions is empty", () => {
  expect(filterByRange(sessions, "2026-12-29", "2026-12-30")).toEqual([]);
});
