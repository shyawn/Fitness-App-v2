import { week } from "@/constants";
import { Workout } from "@/types";

const PLAN_APP = "fitness-app-v2";
const PLAN_VERSION = 1;
const MAX_SETS = 20;

// The file format is described in plans/plan-format.md.
export type PlanExercise = {
  name: string;
  sets: number;
  reps: string; // "5-8"
  weight: string; // kg, "" when still to be found
  nextReps?: string; // "8/7/6"
  goal?: string;
  restSeconds?: number;
  superset?: string;
  muscleGroup?: string;
  notes?: string;
  swap?: PlanExercise;
};

export type Plan = {
  name: string;
  days: { day: string; exercises: PlanExercise[] }[];
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isWholeNumber = (value: unknown, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= max;

const parseExercise = (raw: unknown, where: string): PlanExercise => {
  if (!isObject(raw)) throw new Error(`${where} isn't written correctly.`);

  const text = (key: string) => {
    const value = raw[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "string") {
      throw new Error(`${where}: "${key}" must be text in quotes.`);
    }
    return value.trim() || undefined;
  };

  const name = text("name");
  if (!name) throw new Error(`${where} has no "name".`);
  const at = `${where} (${name})`;

  const reps = text("reps");
  if (!reps) throw new Error(`${at} has no "reps", such as "8-12".`);

  const { sets, weight, restSeconds } = raw;
  if (!isWholeNumber(sets, MAX_SETS)) {
    throw new Error(`${at}: "sets" must be a whole number, 1 to ${MAX_SETS}.`);
  }
  if (restSeconds != null && !isWholeNumber(restSeconds, 3600)) {
    throw new Error(`${at}: "restSeconds" must be a whole number, 1 to 3600.`);
  }
  if (
    weight != null &&
    !(
      typeof weight === "number" &&
      weight > 0 &&
      /^\d+(\.\d{1,2})?$/.test(String(weight))
    )
  ) {
    throw new Error(
      `${at}: "weight" must be a number in kg with up to 2 decimals, or null.`,
    );
  }

  const superset = text("superset")?.toUpperCase();
  if (superset && !/^[A-F]$/.test(superset)) {
    throw new Error(`${at}: "superset" must be a letter from A to F.`);
  }

  return {
    name,
    sets,
    reps,
    weight: weight == null ? "" : String(weight),
    nextReps: text("nextReps"),
    goal: text("goal"),
    restSeconds: restSeconds ?? undefined,
    superset,
    muscleGroup: text("muscleGroup"),
    notes: text("notes"),
    // Uses the same sets and reps as the exercise unless it has its own.
    swap:
      raw.swap == null
        ? undefined
        : parseExercise(
            isObject(raw.swap) ? { sets, reps, ...raw.swap } : raw.swap,
            `${at}, swap`,
          ),
  };
};

// Loading a plan replaces every exercise, so anything unclear is rejected with
// a message that says where the problem is.
export const parsePlan = (input: string): Plan => {
  // Chat apps often wrap copied JSON in ``` fences.
  const json = input
    .trim()
    .replace(/^```\w*\s*/, "")
    .replace(/\s*```$/, "");

  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error("This isn't a plan, or part of it is missing.");
  }

  if (!isObject(raw) || raw.app !== PLAN_APP) {
    throw new Error("This isn't a plan for this app.");
  }
  if (raw.type !== "plan") {
    throw new Error(
      isObject(raw.data)
        ? "This is a backup, not a plan. Use Backup & Restore instead."
        : "This isn't a plan for this app.",
    );
  }
  if (typeof raw.version !== "number" || raw.version > PLAN_VERSION) {
    throw new Error("This plan needs a newer version of the app.");
  }
  if (!Array.isArray(raw.days) || raw.days.length === 0) {
    throw new Error('The plan has no "days".');
  }

  const seen = new Set<string>();
  const days = raw.days.map((rawDay: unknown, idx) => {
    const day =
      isObject(rawDay) && typeof rawDay.day === "string"
        ? week.find(
            (item) => item.toLowerCase() === String(rawDay.day).trim().toLowerCase(),
          )
        : undefined;
    if (!isObject(rawDay) || !day) {
      throw new Error(`Day ${idx + 1} needs a full day name, such as "Monday".`);
    }
    if (seen.has(day)) throw new Error(`${day} is in the plan twice.`);
    seen.add(day);
    if (!Array.isArray(rawDay.exercises) || rawDay.exercises.length === 0) {
      throw new Error(`${day} has no exercises.`);
    }

    const exercises = rawDay.exercises.map((exercise: unknown, i) =>
      parseExercise(exercise, `${day}, exercise ${i + 1}`),
    );
    exercises.forEach(({ superset }) => {
      if (
        superset &&
        exercises.filter((other) => other.superset === superset).length < 2
      ) {
        throw new Error(`${day}: superset ${superset} has only one exercise.`);
      }
    });
    return { day, exercises };
  });

  return {
    name:
      typeof raw.name === "string" && raw.name.trim()
        ? raw.name.trim()
        : "New plan",
    days,
  };
};

// "3 x 5-8, next 8/7/6 at 20 kg"
export const formatTarget = ({
  sets,
  reps,
  weight,
  nextReps,
  goal,
}: PlanExercise) =>
  [
    `${sets} x ${reps}`,
    nextReps && `next ${nextReps}${weight ? ` at ${weight} kg` : ""}`,
    goal,
  ]
    .filter(Boolean)
    .join(", ");

const blankSets = (id: string, { sets, weight }: PlanExercise) =>
  Array.from({ length: sets }, (_, idx) => ({
    id: `${id}-${idx}`,
    reps: "",
    weight,
    done: false,
  }));

// idPrefix must be new each time, so loading a plan again on the same day
// can't overwrite sets already in history. Reps start blank: they are for what
// was actually done, and the target is shown separately.
export const buildPlanWorkouts = (plan: Plan, idPrefix: string): Workout[] =>
  plan.days.flatMap(({ day, exercises }) =>
    exercises.map((exercise, idx) => {
      const id = `${idPrefix}-${day}-${idx}`;
      return {
        id,
        name: exercise.name,
        day,
        target: formatTarget(exercise),
        restSeconds: exercise.restSeconds,
        muscleGroup: exercise.muscleGroup,
        supersetGroup: exercise.superset ?? null,
        remarks: exercise.notes ?? "",
        sets: blankSets(id, exercise),
        swap: exercise.swap && {
          name: exercise.swap.name,
          target: formatTarget(exercise.swap),
          sets: blankSets(`${id}-swap`, exercise.swap),
        },
      };
    }),
  );
