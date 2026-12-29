import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type RestTimerState = {
  workoutId: string | null;
  label: string;
  // The moment rest ends, in ms. Counting down from this instead of counting
  // ticks keeps the time right after the phone was locked. null when paused.
  endsAt: number | null;
  pausedSeconds: number; // time left while paused, 0 once done
};

const initialState: RestTimerState = {
  workoutId: null,
  label: "",
  endsAt: null,
  pausedSeconds: 0,
};

export const secondsLeft = (
  { endsAt, pausedSeconds }: Pick<RestTimerState, "endsAt" | "pausedSeconds">,
  now: number,
) =>
  endsAt === null ? pausedSeconds : Math.max(0, Math.ceil((endsAt - now) / 1000));

const withNow = () => ({ payload: Date.now() });

const restTimerSlice = createSlice({
  name: "restTimer",
  initialState,
  reducers: {
    startTimer: {
      reducer: (
        state,
        action: PayloadAction<{
          workoutId: string;
          label: string;
          endsAt: number;
        }>,
      ) => ({ ...action.payload, pausedSeconds: 0 }),
      prepare: ({
        workoutId,
        label,
        totalSeconds,
      }: {
        workoutId: string;
        label: string;
        totalSeconds: number;
      }) => ({
        payload: { workoutId, label, endsAt: Date.now() + totalSeconds * 1000 },
      }),
    },
    pauseTimer: {
      reducer: (state, action: PayloadAction<number>) => {
        state.pausedSeconds = secondsLeft(state, action.payload);
        state.endsAt = null;
      },
      prepare: withNow,
    },
    resumeTimer: {
      reducer: (state, action: PayloadAction<number>) => {
        if (state.endsAt === null && state.pausedSeconds > 0) {
          state.endsAt = action.payload + state.pausedSeconds * 1000;
        }
      },
      prepare: withNow,
    },
    finishTimer: (state) => {
      state.endsAt = null;
      state.pausedSeconds = 0;
    },
    clearTimer: () => initialState,
  },
});

export const { startTimer, pauseTimer, resumeTimer, finishTimer, clearTimer } =
  restTimerSlice.actions;
export default restTimerSlice.reducer;
