import React, { useState } from "react";
import { TouchableWithoutFeedback, View } from "react-native";
import CaloriesContent from "./CaloriesContent";
import MacroContent from "./MacroContent";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { foodTotals } from "@/utils/daily";

const MacroContainer = ({ date }: { date: string }) => {
  const foods = useSelector((state: RootState) => state.daily.foods);
  const totals = foodTotals(foods, date);
  const [showMacroFraction, setShowMacroFraction] = useState(false);

  return (
    <TouchableWithoutFeedback
      onPress={() => setShowMacroFraction((prev) => !prev)}
    >
      <View>
        <CaloriesContent
          eaten={totals.calories}
          showMacroFraction={showMacroFraction}
        />

        <MacroContent eaten={totals} showMacroFraction={showMacroFraction} />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default MacroContainer;
