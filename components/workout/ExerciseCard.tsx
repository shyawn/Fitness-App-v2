import React from "react";
import { Pressable, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useSelector, useStore } from "react-redux";
import { themed, useColors } from "@/constants/theme";
import { Text } from "@/components/common/AppText";
import { useBottomSheet } from "@/components/common/BottomSheetComp";
import WorkoutSetComp from "@/components/editWorkout/WorkoutSetComp";
import { startTimer } from "@/store/restTimer/restTimerSlice";
import { RootState } from "@/store/store";
import { editWorkoutSets, setSwapped } from "@/store/workoutPlan/workoutSlice";
import { Workout, WorkoutSetType } from "@/types";
import { formatTime } from "@/utils";
import { previousSets, sessionDate } from "@/utils/history";
import { isRoundDone } from "@/utils/superset";
import { activeWorkout } from "@/utils/swap";
import ExerciseMenu, { MenuAction } from "./ExerciseMenu";

const DEFAULT_REST_SECONDS = 60;

const supersetColors: Record<string, string> = {
  A: "#7C9CFF",
  B: "#FFB454",
  C: "#C58BFF",
  D: "#4FD6C4",
};

interface ExerciseCardProps {
  item: Workout;
  isOpen: boolean;
  isDragging: boolean;
  // Whether the card above or below is in the same superset.
  linkedAbove: boolean;
  linkedBelow: boolean;
  onToggle: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDelete: () => void;
}

const ExerciseCard = ({
  item,
  isOpen,
  isDragging,
  linkedAbove,
  linkedBelow,
  onToggle,
  onDragStart,
  onDragEnd,
  onDelete,
}: ExerciseCardProps) => {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const store = useStore<RootState>();
  const { dispatch } = store;
  const { expandSheet, closeSheet } = useBottomSheet();
  const entries = useSelector((state: RootState) => state.history.entries);
  const lastResetDate = useSelector(
    (state: RootState) => state.reset.lastResetDate,
  );

  const active = activeWorkout(item);
  const { swapped } = active;
  const doneCount = active.sets.filter((set) => set.done).length;
  const isComplete = doneCount > 0 && doneCount === active.sets.length;
  const restSeconds = item.restSeconds || DEFAULT_REST_SECONDS;
  const supersetColor = item.supersetGroup
    ? (supersetColors[item.supersetGroup] ?? supersetColors.C)
    : undefined;

  // Starts from the saved sets, not the drawn ones, which can be a step behind.
  const updateSets = (update: (sets: WorkoutSetType[]) => WorkoutSetType[]) => {
    const saved = store.getState().workout.find(({ id }) => id === item.id);
    const sets = swapped ? saved?.swap?.sets : saved?.sets;
    if (!sets) return;
    dispatch(
      editWorkoutSets({ workoutId: item.id, sets: update(sets), swapped }),
    );
  };

  const startRest = () =>
    dispatch(
      startTimer({
        workoutId: item.id,
        label: active.name,
        totalSeconds: restSeconds,
      }),
    );

  const handleTicked = (index: number) => {
    if (isRoundDone(store.getState().workout, item, index)) startRest();
  };

  const openMenu = () => {
    const lastSet = active.sets[active.sets.length - 1];
    const actions: MenuAction[] = [
      {
        icon: "pencil",
        title: "Edit exercise",
        onPress: () => {
          // A number still being typed is only saved as the menu opens.
          const saved =
            store.getState().workout.find(({ id }) => id === item.id) ?? item;
          router.push({
            pathname: "/editWorkout",
            params: {
              ...saved,
              sets: JSON.stringify(saved.sets),
              priority: saved.priority ? "true" : "",
              swap: saved.swap ? JSON.stringify(saved.swap) : "",
              swapped: saved.swapped ? "true" : "",
            },
          });
        },
      },
      {
        icon: "trash-outline",
        title: "Delete exercise",
        destructive: true,
        onPress: onDelete,
      },
    ];
    // A ticked set is already in history, so it has to be unticked first.
    if (active.sets.length > 1 && !lastSet.done) {
      actions.unshift({
        icon: "remove",
        title: "Remove last set",
        onPress: () =>
          updateSets((sets) => sets.filter(({ id }) => id !== lastSet.id)),
      });
    }
    if (item.swap) {
      actions.unshift({
        icon: "swap-horizontal",
        title: swapped ? `Back to ${item.name}` : `Swap to ${item.swap.name}`,
        onPress: () =>
          dispatch(setSwapped({ workoutId: item.id, swapped: !swapped })),
      });
    }
    expandSheet(
      <ExerciseMenu title={active.name} actions={actions} onClose={closeSheet} />,
    );
  };

  return (
    <View style={styles.row}>
      {supersetColor && !isDragging && (linkedAbove || linkedBelow) && (
        <View
          style={[
            styles.link,
            {
              backgroundColor: supersetColor,
              top: linkedAbove ? 0 : 24,
              bottom: linkedBelow ? 0 : 24,
            },
          ]}
        />
      )}

      <View style={[styles.card, isComplete && styles.complete]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          onPress={onToggle}
          onLongPress={() => {
            onDragStart();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          onPressOut={onDragEnd}
          className="flex-row items-center p-3"
        >
          <View className="flex-1 pr-2">
            <View className="flex-row items-center gap-2">
              {isDragging && (
                <MaterialIcons
                  name="drag-indicator"
                  size={18}
                  color={colors.muted}
                />
              )}
              <Text
                className="font-semibold text-[16px] capitalize shrink"
                numberOfLines={isOpen ? 2 : 1}
              >
                {active.name}
              </Text>
              {supersetColor && (
                <View style={[styles.pill, { backgroundColor: supersetColor }]}>
                  <Text className="text-on-accent text-[10px] font-semibold">
                    Superset {item.supersetGroup}
                  </Text>
                </View>
              )}
            </View>
            {swapped && (
              <Text className="text-accent-ink text-[12px] mt-1">
                Instead of {item.name}
              </Text>
            )}
            {!!active.target && (
              <Text className="text-muted text-[12px] mt-1">
                {active.target}
              </Text>
            )}
          </View>

          <Text
            className={`text-[13px] font-semibold ${isComplete ? "text-accent-ink" : "text-muted"}`}
            accessibilityLabel={`${doneCount} of ${active.sets.length} sets done`}
          >
            {doneCount}/{active.sets.length}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`More options for ${active.name}`}
            className="w-10 h-10 items-center justify-center -mr-2"
            hitSlop={6}
            onPress={openMenu}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.ink} />
          </TouchableOpacity>
        </Pressable>

        {isOpen && (
          <View className="px-3 pb-3">
            {/* Remarks are about the exercise itself, not its stand-in. */}
            {!!item.remarks && !swapped && (
              <Text className="text-muted text-[13px] leading-5 mb-3">
                {item.remarks}
              </Text>
            )}
            <WorkoutSetComp
              sets={active.sets}
              onChange={updateSets}
              previous={previousSets(
                entries,
                active.name,
                sessionDate(lastResetDate),
              )}
              onTicked={handleTicked}
              action={
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Start rest for ${active.name}`}
                  className="flex-row items-center gap-2 px-4 rounded-lg bg-raised"
                  onPress={startRest}
                >
                  <Ionicons
                    name="timer-outline"
                    size={18}
                    color={colors.accentInk}
                  />
                  <Text className="text-[14px] font-medium">
                    {formatTime(restSeconds)}
                  </Text>
                </TouchableOpacity>
              }
            />
          </View>
        )}
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  // The space between cards is padding, so a superset's line has no gap in it.
  row: {
    paddingHorizontal: 24,
    paddingVertical: 4,
  },
  link: {
    position: "absolute",
    left: 12,
    width: 3,
  },
  card: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 16,
    overflow: "hidden",
  },
  complete: {
    backgroundColor: c.accentSoft,
    borderColor: c.accentInk,
  },
  pill: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 0,
  },
}));

export default ExerciseCard;
