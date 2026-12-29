import {
  configureStore,
  combineReducers,
  UnknownAction,
} from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  PERSIST,
  persistReducer,
  persistStore,
  FLUSH,
  // PAUSE,
  // PURGE,
  // REGISTER,
  // REHYDRATE,
} from "redux-persist";
import workoutReducer from "./workoutPlan/workoutSlice";
import settingsReducer from "./settings/settingsSlice";
import calendarReducer from "./calendar/calendarSlice";
import macrosReducer from "./macros/macroSlice";
import hydrationReducer from "./hydration/hydrationSlice";
import profileReducer from "./profile/profileSlice";
import resetReducer from "./reset/resetSlice";
import restTimerReducer from "./restTimer/restTimerSlice";
import dailyReducer from "./daily/dailySlice";
import historyReducer from "./history/historySlice";
import { historyMiddleware } from "./history/historyMiddleware";
import { restoreBackup } from "./restore";

const appReducer = combineReducers({
  workout: workoutReducer,
  calendar: calendarReducer,
  macros: macrosReducer,
  hydration: hydrationReducer,
  profile: profileReducer,
  reset: resetReducer,
  restTimer: restTimerReducer,
  settings: settingsReducer,
  // Saved under its own key: it only ever grows, and this way it isn't
  // rewritten on every change elsewhere in the app.
  history: persistReducer(
    { key: "history", storage: AsyncStorage },
    historyReducer,
  ),
  daily: persistReducer({ key: "daily", storage: AsyncStorage }, dailyReducer),
});

export type AppState = ReturnType<typeof appReducer>;

const rootReducer = (
  state: AppState | undefined,
  action: UnknownAction,
): AppState => {
  const nextState = appReducer(state, action);
  if (!restoreBackup.match(action)) return nextState;

  // historySlice and dailySlice restore their own parts.
  const { history, daily, ...rest } = action.payload;
  return { ...nextState, ...rest };
};

const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  // calendar (the selected day) isn't saved, so the app always opens on today.
  blacklist: ["restTimer", "history", "daily", "calendar"],
  // version: 1,
  // storage: reduxStorage,
  // timeout: 0,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, PERSIST],
        // ignoredActions: [REHYDRATE, PAUSE, PURGE, REGISTER],
        // ignoredPaths: ["register"],
      },
    }).concat(historyMiddleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
