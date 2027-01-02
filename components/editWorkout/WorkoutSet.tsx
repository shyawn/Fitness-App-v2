import { useColors } from "@/constants/theme";
import { Workout } from "@/types";
import React, { Dispatch, SetStateAction } from "react";
import { View } from "react-native";
import { Text } from "@/components/common/AppText";
import WorkoutSetComp from "./WorkoutSetComp";

interface WorkoutSetProps {
  workout: Workout;
  error: boolean;
  setWorkout: Dispatch<SetStateAction<Workout>>;
}

const WorkoutSet = ({ workout, error, setWorkout }: WorkoutSetProps) => {
  const colors = useColors();
  return (
    <View className="px-6 mb-4">
      <Text className="mb-2 font-semibold text-[18px] text-muted">Sets</Text>

      <View
        className="p-3 border border-line bg-card rounded-lg"
        style={error && { borderColor: colors.danger }}
      >
        <WorkoutSetComp
          sets={workout.sets}
          onChange={(update) =>
            setWorkout((prev) => ({ ...prev, sets: update(prev.sets) }))
          }
        />
      </View>
    </View>
  );
};

export default WorkoutSet;
