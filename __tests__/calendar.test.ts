import reducer, { selectDay, showWeek } from "@/store/calendar/calendarSlice";
import { weekOf, weeksUntil } from "@/utils/calendar";

test("picking a day shows its week, swiping keeps the day", () => {
  let state = reducer(undefined, selectDay("2026-12-29"));
  expect(state).toEqual({ selectedDay: "2026-12-29", week: "2026-12-27" });
  state = reducer(state, showWeek("2026-12-13"));
  expect(state).toEqual({ selectedDay: "2026-12-29", week: "2026-12-13" });
});

test("weeks start on Sunday, across a new year too", () => {
  expect(weekOf("2026-12-27")).toBe("2026-12-27");
  expect(weekOf("2027-01-02")).toBe("2026-12-27");
});

test("the strip covers a year, or all of an older history", () => {
  const year = weeksUntil("2026-12-29", ["2026-12-01"]);
  expect(year).toHaveLength(53);
  expect(year[52]).toBe("2026-12-27");

  const older = weeksUntil("2026-12-29", ["2026-12-01", "2025-06-04"]);
  expect(older[0]).toBe("2025-06-01");
  expect(older[older.length - 1]).toBe("2026-12-27");
  expect(new Set(older).size).toBe(older.length);
});
