import { themed, useColors } from "@/constants/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { TouchableOpacity } from "react-native";

interface CloseIconProps {
  onPress: () => void;
  style?: object;
}

const CloseIcon = ({ onPress, style }: CloseIconProps) => {
  const colors = useColors();
  const styles = useStyles();
  return (
    <TouchableOpacity style={[styles.container, style]} onPress={onPress}>
      <Ionicons name="close-outline" color={colors.muted} size={20} />
    </TouchableOpacity>
  );
};

const useStyles = themed((c) => ({
  container: {
    width: 28,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.raised,
    borderRadius: 100,
    zIndex: 10,
  },
}));

export default CloseIcon;
