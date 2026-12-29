import { HistoryEntry, HistorySet } from "@/types";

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
