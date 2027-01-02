import { themed, useColors } from "@/constants/theme";
import { REGEX } from "@/constants/regex";
import { Typography } from "@/constants/typography";
import { HistorySet, WorkoutSetType } from "@/types";
import { isEmptyWorkoutInput } from "@/utils";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import { Keyboard, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { Text, TextInput } from "@/components/common/AppText";

interface IndivSetCompProps {
  index: number;
  set: WorkoutSetType;
  previous?: HistorySet | null; // null: nothing logged. undefined: no column
  onChange: (changes: Partial<WorkoutSetType>) => void;
  onTicked: () => void;
  onDelete?: () => void;
}

// Typing stays in the box until it ends, so the store isn't saved on every
// key. Follows the saved value when that changes, such as on the daily reset.
const useDraft = (saved: string) => {
  const [text, setText] = useState(saved);
  const [lastSaved, setLastSaved] = useState(saved);
  if (saved !== lastSaved) {
    setLastSaved(saved);
    setText(saved);
  }
  return [text, setText] as const;
};

const IndivSetComp = ({
  index,
  set,
  previous,
  onChange,
  onTicked,
  onDelete,
}: IndivSetCompProps) => {
  const colors = useColors();
  const styles = useStyles();
  const [reps, setReps] = useDraft(set.reps);
  const [weight, setWeight] = useDraft(set.weight);
  // Set when a tick is refused, to show which box still needs a number.
  const [showMissing, setShowMissing] = useState(false);

  const isIncomplete = isEmptyWorkoutInput(reps) || isEmptyWorkoutInput(weight);

  // A ticked set that loses a number is no longer done.
  const save = () =>
    onChange({ reps, weight, ...(isIncomplete && { done: false }) });

  const handleDone = () => {
    if (isIncomplete && !set.done) {
      setShowMissing(true);
      return;
    }
    setShowMissing(false);
    Keyboard.dismiss();
    onChange({ reps, weight, done: !set.done });
    if (!set.done) onTicked();
  };

  const input = (
    field: "reps" | "weight",
    label: string,
    value: string,
    setValue: (text: string) => void,
    allowed: RegExp,
  ) => (
    <TextInput
      style={[
        setColumns.input,
        styles.input,
        showMissing && isEmptyWorkoutInput(value) && styles.missing,
      ]}
      accessibilityLabel={`Set ${index} ${label}`}
      placeholder="0"
      // Single-line boxes scroll sideways on Android, which puts the cursor at
      // the right edge of an empty, centred one. Done still closes the keyboard.
      multiline={Platform.OS === "android"}
      submitBehavior="blurAndSubmit"
      value={value}
      keyboardType="decimal-pad"
      selectTextOnFocus
      onChangeText={(text) => {
        if (text !== "" && !allowed.test(text)) return;
        setValue(text);
        // The edit page's Save can be tapped while still typing.
        if (onDelete) onChange({ [field]: text });
      }}
      onEndEditing={save}
    />
  );

  return (
    <View
      style={[
        setColumns.row,
        styles.row,
        set.done && { backgroundColor: colors.accentSoft },
      ]}
    >
      <Text style={[Typography.body, setColumns.index, styles.index]}>
        {index}
      </Text>

      {previous !== undefined && (
        <Text
          style={[setColumns.previous, styles.previous]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {previous ? `${Number(previous.weight)} × ${previous.reps}` : "–"}
        </Text>
      )}

      {input("reps", "reps", reps, setReps, REGEX.WHOLE_NUMBER)}
      {input("weight", "weight in kg", weight, setWeight, REGEX.WEIGHT)}

      <TouchableOpacity
        style={[
          setColumns.button,
          { backgroundColor: set.done ? colors.accent : colors.line },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: set.done }}
        accessibilityLabel={`Set ${index} done`}
        hitSlop={4}
        onPress={handleDone}
      >
        <Ionicons
          name="checkmark"
          color={set.done ? colors.onAccent : colors.muted}
          size={20}
        />
      </TouchableOpacity>

      {onDelete && (
        <TouchableOpacity
          style={setColumns.button}
          accessibilityLabel={`Delete set ${index}`}
          onPress={onDelete}
        >
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Shared with the headings above the rows, so the columns line up.
export const setColumns = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  index: { width: 24, textAlign: "center" },
  previous: { width: 72, textAlign: "center" },
  input: {
    flex: 1,
    minWidth: 0,
    textAlign: "center",
    textAlignVertical: "center",
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});

const useStyles = themed((c) => ({
  row: {
    backgroundColor: c.raised,
    borderRadius: 10,
    marginTop: 6,
  },
  index: {
    fontWeight: 500,
  },
  previous: {
    fontSize: 13,
    color: c.muted,
  },
  input: {
    height: 36,
    paddingVertical: 0,
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.card,
    borderRadius: 8,
  },
  missing: {
    borderColor: c.danger,
  },
}));

export default IndivSetComp;
