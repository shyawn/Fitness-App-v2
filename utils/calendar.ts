import {
  addWeeks,
  differenceInCalendarWeeks,
  parseISO,
  startOfWeek,
  subWeeks,
} from "date-fns";
import { toDateKey } from "./daily";

// The Sunday a day's week starts on.
export const weekOf = (day: string) => toDateKey(startOfWeek(parseISO(day)));

// Every week the strip can show, oldest first: a year back, or further if there
// is older history.
export const weeksUntil = (today: string, historyDates: string[]) => {
  const yearAgo = weekOf(toDateKey(subWeeks(parseISO(today), 52)));
  const first = historyDates.reduce(
    (oldest, date) => (date < oldest ? weekOf(date) : oldest),
    yearAgo,
  );
  const count =
    differenceInCalendarWeeks(parseISO(today), parseISO(first)) + 1;
  return Array.from({ length: count }, (_, idx) =>
    toDateKey(addWeeks(parseISO(first), idx)),
  );
};
