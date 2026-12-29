import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addWater,
  deleteFood,
  recordWeight,
  saveFood,
} from "@/store/daily/dailySlice";
import { restoreBackup } from "@/store/restore";
import reducer, {
  clearTimer,
  pauseTimer,
  resumeTimer,
  secondsLeft,
  startTimer,
} from "@/store/restTimer/restTimerSlice";
import { persistor, store } from "@/store/store";
import { createBackup, parseBackup } from "@/utils/backup";
import { foodTotals, goalLeft, goalPercent } from "@/utils/daily";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

afterAll(() => persistor.pause());

const daily = () => store.getState().daily;
const rice = {
  id: "1",
  date: "2026-12-29",
  name: "Chicken rice",
  calories: 600,
  protein: 30.1,
  carbs: 75,
  fats: 20,
};

test("food, water and weight are kept by day", () => {
  store.dispatch(saveFood(rice));
  store.dispatch(saveFood({ ...rice, id: "2", protein: 0.2 }));
  store.dispatch(saveFood({ ...rice, id: "3", date: "2026-12-30" }));
  expect(foodTotals(daily().foods, "2026-12-29")).toMatchObject({
    calories: 1200,
    protein: 30.3,
  });

  store.dispatch(saveFood({ ...rice, id: "2", calories: 100 }));
  store.dispatch(deleteFood("1"));
  expect(foodTotals(daily().foods, "2026-12-29").calories).toBe(100);

  store.dispatch(addWater({ date: "2026-12-29", amount: 250 }));
  store.dispatch(addWater({ date: "2026-12-30", amount: 500 }));
  store.dispatch(addWater({ date: "2026-12-30", amount: -750 }));
  expect(daily().water).toEqual({ "2026-12-29": 250, "2026-12-30": 0 });

  store.dispatch(recordWeight({ date: "2026-12-29", weight: 70 }));
  store.dispatch(recordWeight({ date: "2026-12-29", weight: 70.5 }));
  expect(daily().weight).toEqual({ "2026-12-29": 70.5 });
});

test("goals handle zero and going over", () => {
  expect(goalPercent(0, 50)).toBe(0);
  expect(goalPercent(100, 150)).toBe(100);
  expect(goalLeft(100, 150)).toEqual({ amount: 50, label: "over" });
});

test("daily records are saved, backed up and restored", async () => {
  const saved = JSON.parse(JSON.stringify(daily()));
  const text = createBackup(store.getState());
  store.dispatch(deleteFood("2"));
  store.dispatch(addWater({ date: "2026-12-31", amount: 250 }));
  store.dispatch(restoreBackup(parseBackup(text).data));
  expect(daily()).toEqual(saved);

  await persistor.flush();
  const stored = JSON.parse((await AsyncStorage.getItem("persist:daily"))!);
  expect(JSON.parse(stored.foods)).toEqual(saved.foods);

  // Backups from before these records existed leave them alone.
  const old = JSON.parse(text);
  old.version = 2;
  delete old.data.daily;
  store.dispatch(restoreBackup(parseBackup(JSON.stringify(old)).data));
  expect(daily()).toEqual(saved);

  const broken = JSON.parse(text);
  broken.data.daily.water = { "2026-12-29": "250" };
  expect(() => parseBackup(JSON.stringify(broken))).toThrow(/damaged/);
});

test("the rest timer stays right after a long gap, and while paused", () => {
  jest.useFakeTimers({ now: 0 });
  let timer = reducer(
    undefined,
    startTimer({ workoutId: "1", label: "Squat", totalSeconds: 180 }),
  );
  jest.setSystemTime(100_000); // locked for 100 s: nothing ran in between
  expect(secondsLeft(timer, Date.now())).toBe(80);

  timer = reducer(timer, pauseTimer());
  jest.setSystemTime(500_000);
  expect(secondsLeft(timer, Date.now())).toBe(80);
  timer = reducer(timer, resumeTimer());
  jest.setSystemTime(530_000);
  expect(secondsLeft(timer, Date.now())).toBe(50);
  jest.setSystemTime(900_000);
  expect(secondsLeft(timer, Date.now())).toBe(0);
  expect(reducer(timer, clearTimer()).workoutId).toBeNull();
  jest.useRealTimers();
});
