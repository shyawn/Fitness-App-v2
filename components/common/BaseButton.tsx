import React, { ComponentProps } from "react";
import { TouchableOpacity } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useColors } from "@/constants/theme";
import { Text } from "./AppText";

interface ButtonProps {
  text: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
  disabled?: boolean;
  onPress: () => void;
}

const BaseButton = ({ text, icon, disabled = false, onPress }: ButtonProps) => {
  const colors = useColors();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      className={`h-[52px] rounded-2xl flex-row gap-2 items-center justify-center ${disabled ? "bg-raised" : "bg-accent"}`}
      onPress={onPress}
      disabled={disabled}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={21}
          color={disabled ? colors.faint : colors.onAccent}
        />
      )}
      <Text
        className={`font-extrabold tracking-wide text-[17px] ${disabled ? "text-faint" : "text-on-accent"}`}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
};

export default BaseButton;
