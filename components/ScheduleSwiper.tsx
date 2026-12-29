import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { addDays, format, parseISO } from "date-fns";
import { useIsFocused } from "@react-navigation/native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useDispatch, useSelector } from "react-redux";
import { themed, useColors } from "@/constants/theme";
import { RootState } from "@/store/store";
import { selectDay, showWeek } from "@/store/calendar/calendarSlice";
import { weekOf, weeksUntil } from "@/utils/calendar";
import { toDateKey } from "@/utils/daily";
import { Text } from "./common/AppText";

const HEIGHT = 80;

// Each day shows a tick once a set was done, a dumbbell if the plan has
// exercises that day, or a moon for rest.
export default function ScheduleSwiper({ workout }: { workout: boolean }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const colors = useColors();
  const styles = useStyles();
  const { width } = useWindowDimensions();

  const { selectedDay, week } = useSelector(
    (state: RootState) => state.calendar,
  );
  const workoutList = useSelector((state: RootState) => state.workout);
  const entries = useSelector((state: RootState) => state.history.entries);

  const planned = useMemo(
    () => new Set(workoutList.map((item) => item.day)),
    [workoutList],
  );
  const trained = useMemo(
    () => new Set(entries.map((entry) => entry.date)),
    [entries],
  );

  const today = toDateKey(new Date());
  const weeks = useMemo(
    () => weeksUntil(today, [...trained]),
    [today, trained],
  );
  const index = Math.max(0, weeks.indexOf(week));

  // Home and My Plan each have a strip. The one being swiped sets the week, and
  // the other follows: at once, and again when it's opened, as a hidden screen
  // can lose its scroll position.
  const list = useRef<ScrollView>(null);
  const [start] = useState({ x: index * width, y: 0 });
  const isFocused = useIsFocused();
  useEffect(() => {
    list.current?.scrollTo({ x: index * width, animated: false });
  }, [index, width, weeks.length, isFocused]);

  const isThisWeek = week === weekOf(today);
  const monthOf =
    weekOf(selectedDay) === week
      ? parseISO(selectedDay)
      : addDays(parseISO(week), 3);

  const renderDay = (date: Date) => {
    const key = toDateKey(date);
    const isSelected = key === selectedDay;
    const status = trained.has(key)
      ? ({ icon: "checkmark-circle", label: "workout done" } as const)
      : planned.has(format(date, "EEEE"))
        ? ({ icon: "barbell", label: "workout day" } as const)
        : ({ icon: "moon", label: "rest day" } as const);
    const colour = isSelected
      ? colors.onAccent
      : key === today
        ? colors.ink
        : colors.muted;

    return (
      <TouchableOpacity
        key={key}
        accessibilityRole="button"
        accessibilityLabel={`${format(date, "EEEE d MMMM")}, ${status.label}`}
        accessibilityState={{ selected: isSelected }}
        disabled={key > today}
        onPress={() => dispatch(selectDay(key))}
        activeOpacity={0.7}
        style={[
          styles.day,
          key === today && styles.today,
          isSelected && styles.selected,
          key > today && styles.future,
        ]}
      >
        <Text className="text-[11px] font-medium" style={{ color: colour }}>
          {format(date, "EEE")}
        </Text>
        <Text
          className="text-[20px] font-black tracking-wide"
          style={{ color: colour }}
        >
          {format(date, "d")}
        </Text>
        <Ionicons
          name={status.icon}
          size={12}
          color={trained.has(key) && !isSelected ? colors.accentInk : colour}
        />
      </TouchableOpacity>
    );
  };

  return (
    <>
      <View className="px-6 h-8 mb-2 flex-row items-center justify-between">
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Open calendar"
          hitSlop={10}
          className="flex-row items-center gap-1"
          onPress={() => router.push("/calendar")}
        >
          <Text className="text-[16px] font-semibold">
            {format(monthOf, "MMMM yyyy")}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accentInk} />
        </TouchableOpacity>

        {(!isThisWeek || selectedDay !== today) && (
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <TouchableOpacity
              accessibilityRole="button"
              hitSlop={8}
              className="bg-accent-soft rounded-full px-3 py-1"
              onPress={() => dispatch(selectDay(today))}
            >
              <Text className="text-[13px] font-semibold text-accent-ink">
                Today
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>

      <ScrollView
        ref={list}
        style={styles.strip}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={start}
        onMomentumScrollEnd={({ nativeEvent }) => {
          const shown = weeks[Math.round(nativeEvent.contentOffset.x / width)];
          if (shown && shown !== week) dispatch(showWeek(shown));
        }}
      >
        {/* Every week has its place, but only those near the shown one are
            drawn. A FlatList does this too, but stays blank when it's moved
            while its screen is hidden. */}
        {weeks.map((item, idx) => (
          <View key={item} style={[styles.week, { width }]}>
            {Math.abs(idx - index) <= 2 &&
              Array.from({ length: 7 }, (_, day) =>
                renderDay(addDays(parseISO(item), day)),
              )}
          </View>
        ))}
      </ScrollView>

      {workout && (
        <View className="px-6 mb-3 flex-row items-center justify-between">
          <Text className="text-[16px] font-semibold text-muted">
            {format(parseISO(selectedDay), "EEEE, d MMMM")}
          </Text>

          <TouchableOpacity
            accessibilityLabel="Add exercise"
            hitSlop={8}
            onPress={() => router.push("/editWorkout")}
            className="w-8 h-8 rounded-full bg-card border border-line items-center justify-center"
          >
            <Ionicons name="add" size={20} color={colors.accentInk} />
          </TouchableOpacity>
        </View>
      )}
    </>
  );
}

const useStyles = themed((c) => ({
  strip: {
    height: HEIGHT,
    flexGrow: 0,
    marginBottom: 14,
  },
  week: {
    flexDirection: "row",
    paddingHorizontal: 16,
  },
  day: {
    flex: 1,
    height: HEIGHT,
    marginHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 14,
    backgroundColor: c.card,
  },
  today: {
    borderColor: c.accentInk,
  },
  selected: {
    backgroundColor: c.accent,
    borderColor: c.accent,
  },
  future: {
    backgroundColor: "transparent",
  },
}));
