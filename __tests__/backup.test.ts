import AsyncStorage from "@react-native-async-storage/async-storage";
import { restoreBackup } from "@/store/restore";
import { persistor, store } from "@/store/store";
import { addWorkout, deleteWorkout } from "@/store/workoutPlan/workoutSlice";
import { updateUsername } from "@/store/profile/profileSlice";
import { createBackup, parseBackup } from "@/utils/backup";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const squat = {
  id: "1",
  name: "Barbell Squat",
  day: "Monday",
  sets: [{ id: "s1", reps: "7", weight: "21.25", done: true }],
  remarks: "belt",
  restSeconds: 180,
  supersetGroup: "A",
};

afterAll(() => persistor.pause());

test("backup then restore brings back every field and saves it to storage", async () => {
  store.dispatch(addWorkout(squat));
  store.dispatch(updateUsername("tester"));
  const text = createBackup(store.getState());

  store.dispatch(deleteWorkout(squat));
  store.dispatch(updateUsername("changed"));
  expect(store.getState().workout).toEqual([]);

  store.dispatch(restoreBackup(parseBackup(text).data));
  expect(store.getState().workout).toEqual([squat]);
  expect(store.getState().profile.username).toBe("tester");

  await persistor.flush();
  const saved = JSON.parse((await AsyncStorage.getItem("persist:root"))!);
  expect(JSON.parse(saved.workout)).toEqual([squat]);
});

describe("parseBackup rejects", () => {
  const valid = () => JSON.parse(createBackup(store.getState()));

  test.each([
    ["non-JSON", () => "hello"],
    ["a cut-off file", () => createBackup(store.getState()).slice(0, -40)],
    ["another app's JSON", () => JSON.stringify({ workout: [] })],
    ["a newer version", () => JSON.stringify({ ...valid(), version: 99 })],
    ["missing data", () => JSON.stringify({ ...valid(), data: { workout: [] } })],
    [
      "a version 2 file without history",
      () => {
        const backup = valid();
        delete backup.data.history;
        return JSON.stringify(backup);
      },
    ],
    [
      "a broken exercise",
      () => {
        const backup = valid();
        backup.data.workout = [{ id: "1", name: "Squat" }];
        return JSON.stringify(backup);
      },
    ],
  ])("%s", (_name, makeText) => {
    expect(() => parseBackup(makeText())).toThrow();
  });
});
