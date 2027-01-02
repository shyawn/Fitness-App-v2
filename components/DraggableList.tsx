import React, { useMemo, useState } from "react";
import { View } from "react-native";
import DragList, { DragListRenderItemInfo } from "react-native-draglist";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useKeyboardScroll } from "@/hooks/useKeyboardScroll";
import { deleteWorkout } from "@/store/workoutPlan/workoutSlice";
import { Workout } from "@/types";
import { inSameSuperset } from "@/utils/superset";
import ConfirmModal from "./common/ConfirmModal";
import { TAB_BAR_SPACE } from "./common/TabBar";
import ExerciseCard from "./workout/ExerciseCard";

interface DraggableProps {
  selectedDay: string;
  onReordered: (updatedData: Workout[]) => void;
}

// Both halves of a superset share a key, so they open and close together.
const openKey = ({ id, day, supersetGroup }: Workout) =>
  supersetGroup ? `${day}-${supersetGroup}` : id;

export default function DraggableList({
  selectedDay,
  onReordered,
}: DraggableProps) {
  const dispatch = useDispatch();
  const workoutList = useSelector((state: RootState) => state.workout);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Workout | null>(null);
  const { listRef, keyboardHeight, onFocus, onScroll } =
    useKeyboardScroll<string>();

  const workouts = workoutList.filter((item) => item.day.includes(selectedDay));

  // The list gets ids, not workouts. It rebuilds every row whenever `data` is
  // a new array, which closes the keyboard and stops a drag, so this must only
  // change when exercises are added, removed or moved.
  const idText = JSON.stringify(workouts.map(({ id }) => id));
  const ids = useMemo<string[]>(() => JSON.parse(idText), [idText]);

  const renderItem = ({
    item: id,
    onDragStart,
    onDragEnd,
    isActive,
  }: DragListRenderItemInfo<string>) => {
    const index = workouts.findIndex((workout) => workout.id === id);
    const item = workouts[index];
    if (!item) return null;
    const key = openKey(item);

    return (
      <ExerciseCard
        item={item}
        isOpen={expandedKey === key}
        isDragging={isActive}
        linkedAbove={inSameSuperset(item, workouts[index - 1])}
        linkedBelow={inSameSuperset(item, workouts[index + 1])}
        onToggle={() => setExpandedKey(expandedKey === key ? null : key)}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDelete={() => setToDelete(item)}
      />
    );
  };

  function reorderWorkout(fromIndex: number, toIndex: number) {
    // Reorder within the filtered (today's) list, then splice the result
    // back into the full list at the original filtered-day positions —
    // reordering against the full list's indices was moving the wrong item
    // whenever other days had workouts in the store.
    const reordered = [...workouts];
    const [movedItem] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedItem);

    let cursor = 0;
    onReordered(
      workoutList.map((item) =>
        item.day.includes(selectedDay) ? reordered[cursor++] : item,
      ),
    );
  }

  return (
    <>
      <View style={{ flex: 1 }} onFocus={onFocus}>
        <DragList
          ref={listRef}
          onScroll={onScroll}
          // Without a set height the list grows past the screen and can't scroll.
          containerStyle={{ flex: 1 }}
          data={ids}
          keyExtractor={(id) => id}
          onReordered={reorderWorkout}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          // One tap on a tick works while the keyboard is open.
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingBottom: TAB_BAR_SPACE + keyboardHeight,
          }}
        />
      </View>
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
