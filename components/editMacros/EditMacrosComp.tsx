import { themed, useColors } from "@/constants/theme";
import { View } from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import React, { useState } from "react";
import { Typography } from "@/constants/typography";
import Ionicons from "@react-native-vector-icons/ionicons";
import { CircularProgress } from "react-native-circular-progress";

interface EditMacrosCompProps {
  macroType: string;
  goal: number;
  setGoal: (value: number) => void;
}

export default function EditMacrosComp({
  macroType,
  goal,
  setGoal,
}: EditMacrosCompProps) {
  const colors = useColors();
  const styles = useStyles();
  const [isFocus, setIsFocus] = useState(false);

  const macroIcon =
    macroType.toLowerCase() === "calories"
      ? "flame"
      : macroType.toLowerCase() === "protein"
        ? "fish-sharp"
        : macroType.toLowerCase() === "carbs"
          ? "nutrition-sharp"
          : "fast-food-sharp";

  const macroColor =
    macroType.toLowerCase() === "calories"
      ? colors.accentInk
      : macroType.toLowerCase() === "protein"
        ? colors.protein
        : macroType.toLowerCase() === "carbs"
          ? colors.carbs
          : colors.fats;

  return (
    <View className="flex flex-row justify-between items-center gap-5">
      <CircularProgress
        size={60}
        width={4}
        fill={50}
        tintColor={macroColor}
        backgroundColor={colors.line}
      >
        {() => (
          <View style={styles.iconContainer}>
            <Ionicons name={macroIcon} color={macroColor} size={20} />
          </View>
        )}
      </CircularProgress>

      <View
        className={`flex-grow justify-center p-3 pl-4 pb-1 bg-card rounded-xl border ${isFocus ? "border-accent-ink" : "border-line"}`}
      >
        <Text style={[Typography.smallBody, styles.description]}>
          {macroType} goal
        </Text>

        <TextInput
          style={styles.textInput}
          placeholder={goal.toString() ?? "0"}
          value={goal.toString()}
          keyboardType="number-pad"
          onChangeText={(text) => {
            if (/^\d*$/.test(text)) setGoal(Number(text));
          }}
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
        />
      </View>
    </View>
  );
}

const useStyles = themed((c) => ({
  iconContainer: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: c.raised,
  },
  description: {
    fontWeight: 500,
    color: c.muted,
    marginLeft: 4,
  },
  textInput: {
    color: c.ink,
  },
}));
