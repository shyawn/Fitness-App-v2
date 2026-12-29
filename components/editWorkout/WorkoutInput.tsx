import { useColors } from "@/constants/theme";
import React from "react";
import { View } from "react-native";
import { TextInput, Text } from "@/components/common/AppText";

interface WorkoutInputProps {
  value: string;
  placeholder: string;
  error: boolean;
  rightLabel?: string;
  isWholeNumber?: boolean;
  style?: object;
  onChangeText: (text: string) => void;
}

const WorkoutInput = ({
  value,
  placeholder,
  error,
  rightLabel,
  isWholeNumber = false,
  style,
  onChangeText,
}: WorkoutInputProps) => {
  const colors = useColors();
  const handleChangeText = (text: string, isWholeNumber: boolean) => {
    if (text === "") {
      onChangeText(text);
      return;
    }

    const regex = isWholeNumber ? /^\d+$/ : /^\d+(\.\d{0,1})?$/;
    if (regex.test(text)) {
      onChangeText(text);
    }
  };

  return (
    <View
      style={[
        {
          borderBottomWidth: 1,
          borderColor: colors.faint,
        },
        error && { borderColor: colors.danger },
        style,
      ]}
    >
      <TextInput
        placeholder={placeholder}
        value={value}
        keyboardType="decimal-pad"
        onChangeText={(text) => handleChangeText(text, isWholeNumber)}
      />

      {!!rightLabel && !!value && (
        <Text className="absolute bottom-[11px] right-0 font-semibold text-muted">
          {rightLabel}
        </Text>
      )}
    </View>
  );
};

export default WorkoutInput;
