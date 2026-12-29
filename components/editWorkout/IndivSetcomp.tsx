import { themed, useColors } from "@/constants/theme";
import { REGEX } from "@/constants/regex";
import { Typography } from "@/constants/typography";
import { Workout, WorkoutSetType } from "@/types";
import { isEmptyWorkoutInput } from "@/utils";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { Dispatch, SetStateAction, useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

interface IndivSetCompProps {
  index: number;
  set: WorkoutSetType;
  setWorkout: Dispatch<SetStateAction<Workout>>;
  onDelete: (id: string) => void;
}

const IndivSetComp = ({
  index,
  set,
  setWorkout,
  onDelete,
}: IndivSetCompProps) => {
  const colors = useColors();
  const styles = useStyles();
  // Kept local so typing doesn't propagate to the parent (and Redux) on
  // every keystroke — when this row lives inside DraggableList's DragList,
  // any Redux update gives the list a new `data` reference, which makes
  // react-native-draglist bump its internal row keys and remount the row,
  // dropping keyboard focus mid-edit. Committing on blur avoids that.
  const [repsText, setRepsText] = useState(set.reps);
  const [weightText, setWeightText] = useState(set.weight);
  // Set when a tick is refused, to show which box still needs a number.
  const [showMissing, setShowMissing] = useState(false);

  const commit = (field: "reps" | "weight", text: string) => {
    setWorkout((prev) => ({
      ...prev,
      sets: prev.sets.map((item) =>
        item.id === set.id ? { ...item, [field]: text } : item,
      ),
    }));
  };

  const handleChange = (field: "reps" | "weight", text: string) => {
    const regex = field === "reps" ? REGEX.WHOLE_NUMBER : REGEX.WEIGHT;
    if (text === "" || regex.test(text)) {
      if (field === "reps") setRepsText(text);
      else setWeightText(text);
    }
  };

  const handleDone = () => {
    if (isEmptyWorkoutInput(repsText) || isEmptyWorkoutInput(weightText)) {
      // Nothing is saved here: an update would redraw the row and lose this.
      setShowMissing(true);
      return;
    }
    setShowMissing(false);

    // One update for all three fields: separate updates would each start from
    // the same old sets, so the last one would undo the others.
    setWorkout((prev) => ({
      ...prev,
      sets: prev.sets.map((item) =>
        item.id === set.id
          ? { ...item, reps: repsText, weight: weightText, done: !item.done }
          : item,
      ),
    }));
  };

  return (
    <View
      style={[
        styles.container,
        index !== 1 && { marginTop: 6 },
        set.done && { backgroundColor: colors.accentSoft },
      ]}
    >
      <Text style={[Typography.body, styles.index]}>{index}</Text>

      <View className="flex-1 flex-row gap-3 mx-3">
        <View className="flex-1">
          <Text style={[Typography.smallBody, styles.subheader]}>Reps</Text>
          <TextInput
            style={[
              styles.inputContainer,
              showMissing && isEmptyWorkoutInput(repsText) && styles.missing,
            ]}
            placeholder="0"
            value={repsText}
            keyboardType="decimal-pad"
            onChangeText={(text) => handleChange("reps", text)}
            onEndEditing={() => commit("reps", repsText)}
          />
        </View>

        <View className="flex-1">
          <Text style={[Typography.smallBody, styles.subheader]}>
            Weight (kg)
          </Text>
          <TextInput
            style={[
              styles.inputContainer,
              showMissing && isEmptyWorkoutInput(weightText) && styles.missing,
            ]}
            placeholder="0"
            value={weightText}
            keyboardType="decimal-pad"
            onChangeText={(text) => handleChange("weight", text)}
            onEndEditing={() => commit("weight", weightText)}
          />
        </View>
      </View>

      <View className="flex flex-row gap-2">
        <TouchableOpacity
          style={{
            height: hp(4),
            width: hp(4),
            backgroundColor: set.done ? colors.accent : colors.line,
          }}
          accessibilityLabel={`Set ${index} done`}
          className="rounded-lg items-center justify-center"
          onPress={handleDone}
        >
          <Ionicons
            name="checkmark"
            color={set.done ? colors.onAccent : colors.muted}
            size={18}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={{ height: hp(4), width: hp(4) }}
          accessibilityLabel={`Delete set ${index}`}
          className="rounded-lg items-center justify-center"
          onPress={() => onDelete(set.id)}
        >
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: c.raised,
    borderWidth: 0.5,
    borderColor: c.line,
    borderRadius: 8,
    padding: 8,
  },
  index: {
    fontWeight: 500,
    width: wp(4),
  },
  subheader: {
    fontWeight: 500,
    color: c.muted,
    marginBottom: 4,
  },
  inputContainer: {
    minWidth: 0,
    textAlign: "center",
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.card,
    paddingVertical: 6,
    borderRadius: 8,
  },
  missing: {
    borderColor: c.danger,
  },
}));

export default IndivSetComp;
