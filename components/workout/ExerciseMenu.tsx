import React from "react";
import { TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useColors } from "@/constants/theme";
import { Text } from "@/components/common/AppText";

export type MenuAction = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  destructive?: boolean;
  onPress: () => void;
};

interface ExerciseMenuProps {
  title: string;
  actions: MenuAction[];
  onClose: () => void;
}

// What the "..." button on an exercise opens.
const ExerciseMenu = ({ title, actions, onClose }: ExerciseMenuProps) => {
  const colors = useColors();
  return (
    <View className="pb-8">
      <Text className="text-[20px] font-semibold mb-2 capitalize">{title}</Text>
      {actions.map(({ icon, title, destructive, onPress }) => (
        <TouchableOpacity
          key={title}
          accessibilityRole="button"
          className="flex-row items-center gap-4 py-3"
          onPress={() => {
            onClose();
            onPress();
          }}
        >
          <View className="w-11 h-11 rounded-full bg-raised items-center justify-center">
            <Ionicons
              name={icon}
              size={20}
              color={destructive ? colors.danger : colors.accentInk}
            />
          </View>
          <Text
            className={`flex-1 text-[16px] font-medium ${destructive ? "text-danger" : ""}`}
          >
            {title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default ExerciseMenu;
