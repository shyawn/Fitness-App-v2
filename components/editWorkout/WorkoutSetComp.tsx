import { themed, useColors } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { HistorySet, WorkoutSetType } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { TouchableOpacity, View } from "react-native";
import { Text } from "@/components/common/AppText";
import IndivSetComp, { setColumns } from "./IndivSetcomp";

interface WorkoutSetCompProps {
  sets: WorkoutSetType[];
  // Takes a function, so two quick changes can't undo each other.
  onChange: (update: (sets: WorkoutSetType[]) => WorkoutSetType[]) => void;
  // Last time's sets, shown under PREV. Leave out when editing the plan, where
  // each set has a delete button instead.
  previous?: HistorySet[];
  onTicked?: (index: number) => void;
  // Shown next to Add Set.
  action?: React.ReactNode;
}

const WorkoutSetComp = ({
  sets,
  onChange,
  previous,
  onTicked,
  action,
}: WorkoutSetCompProps) => {
  const colors = useColors();
  const styles = useStyles();

  const handleAdd = () =>
    onChange((current) => [
      ...current,
      {
        id: Math.random().toString(),
        reps: "",
        weight: current[current.length - 1]?.weight ?? "",
        done: false,
      },
    ]);

  return (
    <View>
      {sets.length > 0 && (
        <View style={[setColumns.row, { paddingVertical: 0 }]}>
          <Text style={[styles.heading, setColumns.index]}>SET</Text>
          {previous && (
            <Text style={[styles.heading, setColumns.previous]}>PREV</Text>
          )}
          <Text style={[styles.heading, setColumns.input]}>REPS</Text>
          <Text style={[styles.heading, setColumns.input]}>KG</Text>
          <View style={styles.headingSpace} />
          {!previous && <View style={styles.headingSpace} />}
        </View>
      )}

      {sets.map((set, idx) => (
        <IndivSetComp
          key={set.id}
          index={idx + 1}
          set={set}
          previous={previous && (previous[idx] ?? null)}
          onChange={(changes) =>
            onChange((current) =>
              current.map((item) =>
                item.id === set.id ? { ...item, ...changes } : item,
              ),
            )
          }
          onTicked={() => onTicked?.(idx)}
          onDelete={
            previous
              ? undefined
              : () =>
                  onChange((current) =>
                    current.filter((item) => item.id !== set.id),
                  )
          }
        />
      ))}

      {sets.length === 0 && (
        <Text style={[Typography.body, styles.emptyText]}>
          No sets yet. Add your first set below
        </Text>
      )}

      <View className="flex-row gap-2 mt-3">
        <TouchableOpacity
          className="flex-1 flex-row gap-2 items-center justify-center border rounded-lg"
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Ionicons name="add" color={colors.accentInk} size={20} />
          <Text style={[Typography.body, styles.addText]}>Add Set</Text>
        </TouchableOpacity>
        {action}
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  heading: {
    fontSize: 11,
    fontWeight: 600,
    color: c.muted,
    textAlign: "center",
  },
  headingSpace: { width: setColumns.button.width },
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
