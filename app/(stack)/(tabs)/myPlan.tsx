import { useColors } from "@/constants/theme";
import DraggableList from "@/components/DraggableList";
import { RootState } from "@/store/store";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/common/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { setWorkoutOrder } from "@/store/workoutPlan/workoutSlice";
import { Workout } from "@/types";
import HomeNav from "@/components/HomeNav";
import { TAB_BAR_SPACE } from "@/components/common/TabBar";
import RestTimerBar from "@/components/RestTimerBar";
import { format, parseISO } from "date-fns";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function MyPlan() {
  const colors = useColors();
  const workoutList = useSelector((state: RootState) => state.workout);
  const selectedDay = useSelector((state: RootState) => state.calendar.selectedDay);
  const day = format(parseISO(selectedDay), "EEE");
  const dispatch = useDispatch();

  const filteredWorkoutList = workoutList.filter((item) =>
    item.day.includes(day)
  );

  return (
    <SafeAreaView
      style={{ flex: 1, flexDirection: "row" }}
      className="space-y-5"
      edges={["top"]}
    >
      <View style={styles.container}>
        <HomeNav title="My Plan" />

        <RestTimerBar />

        {filteredWorkoutList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="barbell-sharp" color={colors.muted} size={38} />
            <Text className="text-center font-semibold text-[16px] leading-8 text-muted mt-2">
              {`No workouts on this day.
Remember to get sufficient rest!`}
            </Text>
          </View>
        ) : (
          <DraggableList
            selectedDay={day} // To filter by selected day
            onReordered={(updatedData: Workout[]) => {
              dispatch(setWorkoutOrder(updatedData));
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // Centres it in the space above the tab bar.
    paddingBottom: TAB_BAR_SPACE,
  },
});
