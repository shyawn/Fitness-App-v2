import { useBottomSheet } from "@/components/common/BottomSheetComp";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import SelectWaterContent from "./SelectWaterContent";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { addWater } from "@/store/daily/dailySlice";

const WaterTrackContainer = ({ date }: { date: string }) => {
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
          <Ionicons name="cafe" color="#6796d6" size={30} />
        </View>

        <View style={styles.waterAmtContainer}>
          <Text style={styles.text}>Water</Text>

          <View style={[styles.innerContainer, styles.waterAmtInnerContainer]}>
            <Text style={[styles.text, styles.waterAmtText]}>
              {drunk} ml
            </Text>

            <TouchableOpacity onPress={handleSelectWater}>
              <Ionicons name="settings-outline" color="#999" size={16} />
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
          <Ionicons name="remove-outline" size={20} />
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityLabel="More water"
          onPress={() => handlePress(true)}
        >
          <Ionicons name="add-circle" color="#404040" size={34} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    marginTop: 16,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e6e6e6",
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
    backgroundColor: "#f7f2f2",
  },
  waterAmtContainer: {
    marginVertical: 2,
    justifyContent: "space-between",
  },
  waterAmtInnerContainer: {
    marginVertical: 5,
  },
  text: {
    fontSize: 13,
    fontWeight: 500,
    color: "#404040",
  },
  waterAmtText: {
    fontSize: 15,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginRight: 14,
  },
  minus: {
    width: 28,
    height: 28,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#404040",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default WaterTrackContainer;
