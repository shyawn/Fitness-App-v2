import { format, parseISO } from "date-fns";
import { HistoryEntry, HistorySet } from "@/types";

// Ticks belong to the day of the last reset, not to the clock. This keeps a
// workout that runs past midnight on the day it started.
export const sessionDate = (lastResetDate: string | null) =>
  format(lastResetDate ? parseISO(lastResetDate) : new Date(), "yyyy-MM-dd");

const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

// The sets from the last time an exercise was done before this session.
// Matched by name: loading a plan gives every exercise a new id.
export const previousSets = (
  entries: HistoryEntry[],
  name: string,
  session: string,
): HistorySet[] =>
  entries.reduce<HistoryEntry | undefined>(
    (latest, entry) =>
      entry.date < session &&
      sameName(entry.name, name) &&
      (!latest || entry.date >= latest.date)
        ? entry
        : latest,
    undefined,
  )?.sets ?? [];

// 8, 7 and 6 reps at 20 kg become one group: { weight: "20", reps: "8/7/6" }.
// A change of weight starts a new group.
export const groupSetsByWeight = (sets: HistorySet[]) => {
  const groups: { weight: string; reps: string }[] = [];
  sets.forEach(({ weight: rawWeight, reps }) => {
    const weight = String(Number(rawWeight)); // "20." and "20.0" are both 20
    const last = groups[groups.length - 1];
    if (last && last.weight === weight) last.reps += `/${reps}`;
    else groups.push({ weight, reps });
  });
  return groups;
};

type Session = { date: string; items: HistoryEntry[] };

// Newest session first; exercises stay in the order they were done.
export const groupByDate = (entries: HistoryEntry[]): Session[] => {
  const sessions = new Map<string, HistoryEntry[]>();
  entries.forEach((entry) => {
    const session = sessions.get(entry.date);
    if (session) session.push(entry);
    else sessions.set(entry.date, [entry]);
  });
  return Array.from(sessions, ([date, items]) => ({ date, items })).sort(
    (a, b) => b.date.localeCompare(a.date),
  );
};

// Dates are yyyy-MM-dd, so they compare correctly as text.
export const filterByRange = (sessions: Session[], from: string, to: string) =>
  sessions.filter(({ date }) => date >= from && date <= to);

// 2026-12-31 Thu
// Flat DB Press | 18 kg | 9/8/7
export const sessionsToText = (sessions: Session[]) =>
  [...sessions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ date, items }) =>
      [
        format(parseISO(date), "yyyy-MM-dd EEE"),
        ...items.flatMap(({ name, sets }) =>
          groupSetsByWeight(sets).map(
            ({ weight, reps }) => `${name.trim()} | ${weight} kg | ${reps}`,
          ),
        ),
      ].join("\n"),
    )
    .join("\n\n");
