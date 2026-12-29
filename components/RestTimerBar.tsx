import { themed, useColors } from "@/constants/theme";
import React, { useLayoutEffect, useState } from "react";
import { View, TouchableOpacity, Vibration } from "react-native";
import { Text } from "@/components/common/AppText";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  pauseTimer,
  resumeTimer,
  finishTimer,
  clearTimer,
  secondsLeft,
} from "@/store/restTimer/restTimerSlice";
import Ionicons from "@react-native-vector-icons/ionicons";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export default function RestTimerBar() {
  const colors = useColors();
  const styles = useStyles();
  const dispatch = useDispatch<AppDispatch>();
  const timer = useSelector((state: RootState) => state.restTimer);
  const { workoutId, label, endsAt } = timer;
  const [now, setNow] = useState(Date.now());
  const isRunning = endsAt !== null;

  // Runs before drawing, so a new timer never flashes an old time.
  useLayoutEffect(() => {
    if (endsAt === null) return;
    const update = () => {
      const current = Date.now();
      setNow(current);
      if (current < endsAt) return;
      dispatch(finishTimer());
      // No buzz if it ran out long ago, while the phone was locked.
      if (current - endsAt < 3000) Vibration.vibrate([0, 400, 200, 400]);
    };
    update();
    const interval = setInterval(update, 250);
    return () => clearInterval(interval);
  }, [endsAt, dispatch]);

  if (!workoutId) return null;

  const remainingSeconds = secondsLeft(timer, now);
  const isDone = remainingSeconds === 0;

  return (
    <View style={styles.container}>
      <View className="flex-1">
        <Text className="font-semibold text-muted capitalize" numberOfLines={1}>
          {isDone ? "Rest complete" : "Resting"} · {label}
        </Text>
        <Text className="text-accent-ink text-3xl font-bold mt-0.5">
          {formatTime(remainingSeconds)}
        </Text>
      </View>

      <View className="flex-row gap-3">
        {!isDone && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => dispatch(isRunning ? pauseTimer() : resumeTimer())}
          >
            <Ionicons
              name={isRunning ? "pause" : "play"}
              size={18}
              color={colors.ink}
            />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => dispatch(clearTimer())}
        >
          <Ionicons name="close" size={18} color={colors.ink} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const useStyles = themed((c) => ({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.accentInk,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 24,
    marginBottom: 12,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.raised,
  },
}));
