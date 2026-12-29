import React from "react";
import { View } from "react-native";
import MacroBlockComp from "./MacroBlockComp";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

type MacroType = "protein" | "carbs" | "fats";

interface MacroContentProps {
  eaten: Record<MacroType, number>;
  showMacroFraction: boolean;
}

const MacroContent = ({ eaten, showMacroFraction }: MacroContentProps) => {
  const macros: MacroType[] = ["protein", "carbs", "fats"];

  const macroState = useSelector((state: RootState) => state.macros);

  return (
    <View className="mt-4 flex flex-row justify-between">
      {macros.map((macro, idx) => (
        <MacroBlockComp
          key={idx}
          macroType={macro}
          tracked={eaten[macro]}
          goal={macroState[macro].goal}
          showMacroFraction={showMacroFraction}
        />
      ))}
    </View>
  );
};

export default MacroContent;
