import { themed } from "@/constants/theme";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Text } from "@/components/common/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import * as Clipboard from "expo-clipboard";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import ConfirmModal from "@/components/common/ConfirmModal";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";
import { replaceWorkouts } from "@/store/workoutPlan/workoutSlice";
import { pickJsonFile } from "@/utils/backupFile";
import {
  buildPlanWorkouts,
  formatTarget,
  parsePlan,
  Plan,
} from "@/utils/plan";

export default function LoadPlan() {
  const styles = useStyles();
  const dispatch = useDispatch();
  const currentCount = useSelector((state: RootState) => state.workout.length);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);

  const openPlan = async (getText: () => Promise<string | null>) => {
    setMessage("");
    try {
      const text = await getText();
      if (text !== null) setPlan(parsePlan(text));
    } catch (error) {
      setPlan(null);
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  const handleLoad = () => {
    if (!plan) return;
    const workouts = buildPlanWorkouts(plan, Date.now().toString());
    dispatch(replaceWorkouts(workouts));
    setConfirming(false);
    setPlan(null);
    setMessage(`Loaded "${plan.name}" with ${workouts.length} exercises.`);
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>Load New Plan</Text>

        <View className="mt-10 mb-4 gap-3">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <BaseButton
                text="Open file"
                icon="folder-open-outline"
                onPress={() => openPlan(pickJsonFile)}
              />
            </View>
            <View className="flex-1">
              <BaseButton
                text="Paste"
                icon="clipboard-outline"
                onPress={() => openPlan(() => Clipboard.getStringAsync())}
              />
            </View>
          </View>
          {!plan && (
            <Text className="px-1 text-[13px] leading-5 text-muted">
              Open a plan file, or copy a plan's text and paste it. You'll see
              the plan before anything changes. Loading it replaces your
              exercises and keeps your history.
            </Text>
          )}
          {message !== "" && (
            <Text className="text-center mt-3" style={Typography.body}>
              {message}
            </Text>
          )}
        </View>

        {plan && (
          <>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              <Text className="mb-3" style={[Typography.largeBody, styles.day]}>
                {plan.name}
              </Text>
              {plan.days.map(({ day, exercises }) => (
                <View key={day} style={styles.card}>
                  <Text style={[Typography.body, styles.day]}>{day}</Text>
                  {exercises.map((exercise, idx) => (
                    <View key={idx} className="mt-2">
                      <Text style={Typography.body}>
                        {exercise.name}
                        {exercise.superset
                          ? ` (superset ${exercise.superset})`
                          : ""}
                      </Text>
                      <Text className="text-muted" style={{ fontSize: 12 }}>
                        {formatTarget(exercise)}
                      </Text>
                      {exercise.swap && (
                        <Text
                          className="text-muted"
                          style={{ fontSize: 12 }}
                        >
                          Swap: {exercise.swap.name},{" "}
                          {formatTarget(exercise.swap)}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
            <View className="pb-5 pt-2">
              <BaseButton
                text="Load this plan"
                icon="download-outline"
                onPress={() => setConfirming(true)}
              />
            </View>
          </>
        )}
      </View>

      <ConfirmModal
        visible={confirming}
        title="Replace your exercises?"
        message={`This replaces the ${currentCount} exercises in the app now, on every day. Your workout history is kept. Make a backup first if you might want the old exercises again.`}
        confirmText="Replace"
        cancelText="Cancel"
        destructive
        onConfirm={handleLoad}
        onCancel={() => setConfirming(false)}
      />
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  card: {
    backgroundColor: c.card,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: c.line,
    padding: 16,
    marginBottom: 12,
  },
  day: {
    fontWeight: 700,
  },
}));
