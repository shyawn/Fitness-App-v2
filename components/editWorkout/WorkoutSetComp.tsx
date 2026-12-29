import { themed, useColors } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { Workout, WorkoutSetType } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { Dispatch, SetStateAction } from "react";
import { TouchableOpacity, View } from "react-native";
import { Text } from "@/components/common/AppText";
import IndivSetComp from "./IndivSetcomp";
import { editWorkoutSets } from "@/store/workoutPlan/workoutSlice";
import { useDispatch } from "react-redux";

interface WorkoutSetCompProps {
  workout: Workout;
  error?: boolean;
  setWorkout?: Dispatch<SetStateAction<Workout>>;
}

const WorkoutSetComp = ({
  workout,
  error,
  setWorkout,
}: WorkoutSetCompProps) => {
  const colors = useColors();
  const styles = useStyles();
  const dispatch = useDispatch();

  const updateSets = (newSets: WorkoutSetType[]) => {
    if (setWorkout) {
      setWorkout((prev) => ({ ...prev, sets: newSets }));
    } else {
      dispatch(
        editWorkoutSets({
          workoutId: workout.id,
          sets: newSets,
          swapped: workout.swapped,
        }),
      );
    }
  };

  const handleAdd = () => {
    const newSet: WorkoutSetType = {
      id: Math.random().toString(),
      reps: "",
      weight: "",
      done: false,
    };
    updateSets([...workout.sets, newSet]);
  };

  const handleDelete = (id: string) => {
    updateSets(workout.sets.filter((set) => set.id !== id));
  };

  return (
    <View
      className="p-3 border border-line bg-card rounded-lg"
      style={error && { borderColor: colors.danger }}
    >
      {workout.sets.map((set, idx) => (
        <IndivSetComp
          key={set.id}
          index={idx + 1}
          set={set}
          setWorkout={(updateFn) => {
            const dummyPrev = { sets: workout.sets };
            const result =
              typeof updateFn === "function"
                ? updateFn(dummyPrev as any)
                : updateFn;
            updateSets(result.sets);
          }}
          onDelete={handleDelete}
        />
      ))}

      {workout.sets.length === 0 && (
        <Text style={[Typography.body, styles.emptyText]}>
          No sets yet. Add your first set below
        </Text>
      )}

      <TouchableOpacity
        className="flex flex-row gap-2 items-center justify-center border w-full rounded-lg mt-3"
        style={styles.addButton}
        onPress={handleAdd}
      >
        <Ionicons name="add" color={colors.accentInk} size={20} />
        <Text style={[Typography.body, styles.addText]}>Add Set</Text>
      </TouchableOpacity>
    </View>
  );
};

const useStyles = themed((c) => ({
  addButton: {
    paddingVertical: 8,
    borderColor: c.accentInk,
    borderStyle: "dashed",
  },
  addText: {
    fontWeight: 500,
    color: c.accentInk,
  },
  emptyText: {
    textAlign: "center",
    color: c.muted,
    fontWeight: 500,
    marginVertical: 8,
  },
}));

export default WorkoutSetComp;
