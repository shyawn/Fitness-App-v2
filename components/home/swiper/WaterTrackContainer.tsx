import { themed, useColors } from "@/constants/theme";
import { useBottomSheet } from "@/components/common/BottomSheetComp";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/common/AppText";
import { Typography } from "@/constants/typography";
import SelectWaterContent from "./SelectWaterContent";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { addWater } from "@/store/daily/dailySlice";

const WaterTrackContainer = ({ date }: { date: string }) => {
  const colors = useColors();
  const styles = useStyles();
  const { expandSheet, closeSheet, setContentPanning } = useBottomSheet();
  const handleSelectWater = () => {
    expandSheet(
      <SelectWaterContent onClose={closeSheet} setPanning={setContentPanning} />
    );
  };
  const { servingAmt } = useSelector((state: RootState) => state.hydration);
  const drunk = useSelector((state: RootState) => state.daily.water[date] ?? 0);

  const dispatch = useDispatch();

  const handlePress = (isAddition: boolean) => {
    const amount = isAddition ? servingAmt : -servingAmt;
    dispatch(addWater({ date, amount }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <View style={styles.waterContainer}>
          <Ionicons name="cafe" color={colors.water} size={30} />
        </View>

        <View style={styles.waterAmtContainer}>
          <Text style={[Typography.largeBody, styles.title]}>Water</Text>

          <View style={[styles.innerContainer, styles.waterAmtInnerContainer]}>
            <Text style={[styles.text, styles.waterAmtText]}>
              {drunk} ml
            </Text>

            <TouchableOpacity onPress={handleSelectWater}>
              <Ionicons name="settings-outline" color={colors.muted} size={16} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.optionContainer}>
        <TouchableOpacity
          style={styles.minus}
          accessibilityLabel="Less water"
          onPress={() => handlePress(false)}
        >
          <Ionicons name="remove" color={colors.ink} size={22} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.plus}
          accessibilityLabel="More water"
          onPress={() => handlePress(true)}
        >
          <Ionicons name="add" color={colors.card} size={22} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: c.card,
    marginTop: 16,
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
  },
  innerContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
  },
  waterContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 16,
    backgroundColor: `${c.water}24`,
  },
  waterAmtContainer: {
    marginVertical: 2,
    justifyContent: "space-between",
  },
  waterAmtInnerContainer: {
    marginVertical: 5,
  },
  title: {
    fontWeight: 600,
  },
  text: {
    fontSize: 13,
    fontWeight: 500,
    color: c.ink,
  },
  waterAmtText: {
    fontSize: 15,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginRight: 8,
  },
  minus: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  // Same size and place as the Food card's plus.
  plus: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.ink,
    alignItems: "center",
    justifyContent: "center",
  },
}));

export default WaterTrackContainer;
