import { useColors } from "@/constants/theme";
import { Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/components/common/AppText";
import DragList, { DragListRenderItemInfo } from "react-native-draglist";
import { Workout } from "@/types";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import Ionicons from "@react-native-vector-icons/ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import {
  deleteWorkout,
  editWorkoutSets,
  setSwapped,
} from "@/store/workoutPlan/workoutSlice";
import { startTimer } from "@/store/restTimer/restTimerSlice";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useMemo, useState } from "react";
import WorkoutSetComp from "./editWorkout/WorkoutSetComp";
import { TAB_BAR_SPACE } from "./common/TabBar";
import ConfirmModal from "./common/ConfirmModal";
import { activeWorkout } from "@/utils/swap";

const supersetColors: Record<string, string> = {
  A: "#7C9CFF",
  B: "#FFB454",
  C: "#C58BFF",
  D: "#4FD6C4",
};

const getSupersetColor = (group: string) => supersetColors[group] ?? "#C58BFF";

interface DraggableProps {
  selectedDay: string;
  onReordered: (updatedData: Workout[]) => void;
}

export default function DraggableList({
  selectedDay,
  onReordered,
}: DraggableProps) {
  const colors = useColors();
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const workoutList = useSelector((state: RootState) => state.workout);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Workout | null>(null);

  function keyExtractor(item: Workout) {
    return item.id;
  }

  // Memoized so this only produces a new reference when the underlying data
  // actually changes — react-native-draglist remounts every row whenever
  // `data` changes reference, which would otherwise fire on every unrelated
  // local state change here (e.g. expandedId) and interrupt an in-progress
  // drag gesture.
  const filteredWorkouts = useMemo(
    () => workoutList.filter((item) => item.day.includes(selectedDay)),
    [workoutList, selectedDay]
  );

  function renderItem(info: DragListRenderItemInfo<Workout>) {
    const { item, onDragStart, onDragEnd, isActive: isDragging } = info;
    const isOpen = expandedId === item.id;
    const active = activeWorkout(item);

    const handleUpdateRedux = (action: any) => {
      const updatedWorkout =
        typeof action === "function"
          ? action(active) // if function, pass the current item as 'prev'
          : action; // if object, use it directly

      dispatch(
        editWorkoutSets({
          workoutId: item.id,
          sets: updatedWorkout.sets,
          swapped: active.swapped,
        })
      );
    };

    const workoutComplete =
      Array.isArray(active?.sets) &&
      active.sets.length > 0 &&
      active.sets.every((set) => set.done === true);

    const supersetColor = item.supersetGroup
      ? getSupersetColor(item.supersetGroup)
      : null;

    return (
      <View
        className="my-1 border-[1px] bg-card border-line rounded-2xl overflow-hidden flex-row"
        style={workoutComplete && {
          backgroundColor: colors.accentSoft,
          borderColor: colors.accentInk,
        }}
      >
        {supersetColor && (
          <View style={{ width: 4, backgroundColor: supersetColor }} />
        )}
        <View className="flex-1">
          <Pressable
            key={item.id}
            onPress={() => setExpandedId(isOpen ? null : item.id)}
            onLongPress={() => {
              onDragStart();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            onPressOut={onDragEnd}
            className="p-3"
          >
            <View
              className="w-full flex flex-row justify-between items-center"
              style={isOpen && { marginBottom: 10 }}
            >
              <View className="flex flex-1 pr-2">
                <Animated.View
                  layout={LinearTransition.duration(150)}
                  className="flex-row flex-wrap items-center gap-2 mb-1"
                >
                  {isDragging && (
                    <Animated.View
                      entering={FadeIn.duration(150)}
                      exiting={FadeOut.duration(150)}
                    >
                      <MaterialIcons
                        name="drag-indicator"
                        size={18}
                        color={colors.muted}
                      />
                    </Animated.View>
                  )}
                  <Text
                    className="font-semibold text-[16px] capitalize shrink"
                    numberOfLines={1}
                  >
                    {active.name}
                  </Text>
                  {item.supersetGroup && (
                    <View
                      className="self-start"
                      style={[
                        styles.supersetPill,
                        { backgroundColor: supersetColor ?? undefined },
                      ]}
                    >
                      <Text className="text-on-accent text-[10px] font-semibold">
                        Superset {item.supersetGroup}
                      </Text>
                    </View>
                  )}
                </Animated.View>
                <Text className="text-muted">
                  {Array.isArray(active?.sets) ? active.sets.length : 0} sets &bull;{" "}
                  {Array.isArray(active?.sets)
                    ? active.sets.filter((set) => set.done).length
                    : 0}{" "}
                  completed
                </Text>
                {!!active.target && (
                  <Text className="text-muted text-[12px] mt-1">
                    Target: {active.target}
                  </Text>
                )}
                {item.swap && (
                  <TouchableOpacity
                    className="flex-row items-center gap-1 mt-1 py-1 self-start"
                    hitSlop={6}
                    onPress={() =>
                      dispatch(
                        setSwapped({
                          workoutId: item.id,
                          swapped: !item.swapped,
                        })
                      )
                    }
                  >
                    <Ionicons name="swap-horizontal" size={14} color={colors.accentInk} />
                    <Text className="text-accent-ink text-[12px] font-semibold shrink">
                      {item.swapped
                        ? `Back to ${item.name}`
                        : `Swap to ${item.swap.name}`}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View className="flex flex-row gap-2">
                <TouchableOpacity
                  style={{ height: hp(4), width: hp(4) }}
                  accessibilityLabel={`Start rest for ${active.name}`}
                  className="bg-raised rounded-full items-center justify-center"
                  onPress={() =>
                    dispatch(
                      startTimer({
                        workoutId: item.id,
                        label: active.name,
                        totalSeconds: item.restSeconds || 60,
                      })
                    )
                  }
                >
                  <Ionicons name="timer-outline" size={wp(4.5)} color={colors.accentInk} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ height: hp(4), width: hp(4) }}
                  accessibilityLabel={`Edit ${item.name}`}
                  className="bg-raised rounded-full items-center justify-center"
                  onPress={() =>
                    router.push({
                      pathname: "/editWorkout",
                      params: {
                        ...item,
                        sets: JSON.stringify(item.sets),
                        priority: item.priority ? "true" : "",
                        swap: item.swap ? JSON.stringify(item.swap) : "",
                        swapped: item.swapped ? "true" : "",
                      },
                    })
                  }
                >
                  <Ionicons name="pencil" size={wp(4)} color={colors.muted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ height: hp(4), width: hp(4) }}
                  className="bg-raised rounded-full items-center justify-center"
                  accessibilityLabel={`Delete ${item.name}`}
                  onPress={() => setToDelete(item)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={wp(4.5)}
                    color={colors.danger}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </Pressable>

          {isOpen && (
            <View className="px-3 pb-3">
              <WorkoutSetComp
                workout={active}
                setWorkout={handleUpdateRedux}
              />
            </View>
          )}
        </View>
      </View>
    );
  }

  function reorderWorkout(fromIndex: number, toIndex: number) {
    // Reorder within the filtered (today's) list, then splice the result
    // back into the full list at the original filtered-day positions —
    // reordering against the full list's indices was moving the wrong item
    // whenever other days had workouts in the store.
    const reorderedFiltered = [...filteredWorkouts];
    const [movedItem] = reorderedFiltered.splice(fromIndex, 1);
    reorderedFiltered.splice(toIndex, 0, movedItem);

    let cursor = 0;
    const reorderedList = workoutList.map((item) =>
      item.day.includes(selectedDay) ? reorderedFiltered[cursor++] : item
    );
    onReordered(reorderedList);
  }

  return (
    <>
      <DragList
        // Without a set height the list grows past the screen and can't scroll.
        containerStyle={{ flex: 1 }}
        data={filteredWorkouts}
        keyExtractor={(item) => keyExtractor(item)}
        onReordered={reorderWorkout}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: TAB_BAR_SPACE }}
      />
      <ConfirmModal
        visible={toDelete !== null}
        title="Delete exercise?"
        message={`This removes ${toDelete?.name ?? "it"} from your plan. Workouts you've already done stay in your history.`}
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onConfirm={() => {
          if (toDelete) dispatch(deleteWorkout(toDelete));
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  supersetPill: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 0,
  },
});
