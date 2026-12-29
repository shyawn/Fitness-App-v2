import React, { useMemo, useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";
import { format, getDay, getDaysInMonth, parseISO } from "date-fns";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { Text } from "@/components/common/AppText";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import Calendar from "@/components/common/Calendar";
import { themed, useColors } from "@/constants/theme";
import { Typography } from "@/constants/typography";
import { selectDay } from "@/store/calendar/calendarSlice";
import { RootState } from "@/store/store";
import { weeksUntil } from "@/utils/calendar";
import { toDateKey } from "@/utils/daily";
import { groupSetsByWeight } from "@/utils/history";

const VIEWS = ["Month", "Year"] as const;

const plural = (count: number) =>
  `${count} ${count === 1 ? "workout" : "workouts"}`;

// Opened from the month name above the week strip. Picking a day here picks it
// on Home and My Plan too.
export default function CalendarScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const colors = useColors();
  const styles = useStyles();

  const { selectedDay } = useSelector((state: RootState) => state.calendar);
  const entries = useSelector((state: RootState) => state.history.entries);
  const trained = useMemo(
    () => new Set(entries.map((entry) => entry.date)),
    [entries],
  );

  const today = toDateKey(new Date());
  const firstDay = weeksUntil(today, [...trained])[0];

  const [view, setView] = useState<(typeof VIEWS)[number]>("Month");
  const [month, setMonth] = useState(selectedDay.slice(0, 7)); // yyyy-MM
  const year = Number(month.slice(0, 4));

  const countIn = (period: string) =>
    [...trained].filter((date) => date.startsWith(period)).length;
  const done = entries.filter((entry) => entry.date === selectedDay);

  // Stays inside the months that can be opened.
  const goToYear = (next: number) => {
    const target = `${next}${month.slice(4)}`;
    const last = today.slice(0, 7);
    const first = firstDay.slice(0, 7);
    setMonth(target > last ? last : target < first ? first : target);
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>Calendar</Text>

        <View className="mt-8 mb-4 flex-row bg-card rounded-full p-1">
          {VIEWS.map((name) => (
            <TouchableOpacity
              key={name}
              accessibilityRole="button"
              accessibilityState={{ selected: view === name }}
              className={`flex-1 py-2 rounded-full items-center ${view === name ? "bg-accent" : ""}`}
              onPress={() => setView(name)}
            >
              <Text
                className={`text-[14px] font-semibold ${view === name ? "text-on-accent" : "text-muted"}`}
              >
                {name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row gap-3 mb-4">
          {[
            { label: format(parseISO(month), "MMMM"), count: countIn(month) },
            { label: String(year), count: countIn(String(year)) },
          ].map(({ label, count }) => (
            <View key={label} style={[styles.card, styles.stat]}>
              <Text className="text-[26px] font-bold text-accent-ink">
                {count}
              </Text>
              <Text className="text-[13px] text-muted">
                {count === 1 ? "workout" : "workouts"} in {label}
              </Text>
            </View>
          ))}
        </View>

        {view === "Month" ? (
          <Animated.View key="month" entering={FadeIn.duration(250)}>
            <View style={styles.card}>
              <Calendar
                value={selectedDay}
                initialMonth={month}
                onMonthChange={setMonth}
                min={firstDay}
                max={today}
                marked={trained}
                onSelect={(date) => dispatch(selectDay(date))}
              />
            </View>

            <View style={[styles.card, styles.summary]}>
              <Text className="text-[16px] font-semibold">
                {format(parseISO(selectedDay), "EEEE, d MMMM yyyy")}
              </Text>
              {done.length === 0 && (
                <Text className="text-muted mt-2">No sets logged.</Text>
              )}
              {done.map((entry) => (
                <View
                  key={entry.workoutId}
                  className="flex-row justify-between gap-3 mt-2"
                >
                  <Text className="flex-1 capitalize">{entry.name}</Text>
                  <View className="items-end">
                    {groupSetsByWeight(entry.sets).map((group, idx) => (
                      <Text key={idx} className="text-muted">
                        {group.weight} kg · {group.reps}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>

            <BaseButton text="Open this day" onPress={() => router.back()} />
          </Animated.View>
        ) : (
          <Animated.View key="year" entering={FadeIn.duration(250)}>
            <View className="flex-row items-center justify-between mb-4 px-1">
              {(
                [
                  ["Previous year", "chevron-back", -1],
                  ["Next year", "chevron-forward", 1],
                ] as const
              ).map(([label, icon, step]) => {
                const next = String(year + step);
                const isDisabled =
                  next < firstDay.slice(0, 4) || next > today.slice(0, 4);
                return (
                  <TouchableOpacity
                    key={label}
                    accessibilityLabel={label}
                    hitSlop={12}
                    disabled={isDisabled}
                    onPress={() => goToYear(year + step)}
                  >
                    <Ionicons
                      name={icon}
                      size={22}
                      color={isDisabled ? colors.line : colors.accentInk}
                    />
                  </TouchableOpacity>
                );
              })}
              <Text pointerEvents="none" style={styles.year}>
                {year}
              </Text>
            </View>

            <View className="flex-row flex-wrap justify-between">
              {Array.from({ length: 12 }, (_, idx) => {
                const key = `${year}-${String(idx + 1).padStart(2, "0")}`;
                const first = parseISO(key);
                const isDisabled =
                  key > today.slice(0, 7) || key < firstDay.slice(0, 7);
                return (
                  <TouchableOpacity
                    key={key}
                    accessibilityLabel={`${format(first, "MMMM yyyy")}, ${plural(countIn(key))}`}
                    disabled={isDisabled}
                    style={[
                      styles.card,
                      styles.miniMonth,
                      isDisabled && styles.disabled,
                    ]}
                    onPress={() => {
                      setMonth(key);
                      setView("Month");
                    }}
                  >
                    <Text className="text-[13px] font-semibold mb-2">
                      {format(first, "MMM")}
                    </Text>
                    <View className="flex-row flex-wrap">
                      {Array.from({ length: getDay(first) }, (_, blank) => (
                        <View key={`blank-${blank}`} style={styles.dotCell} />
                      ))}
                      {Array.from(
                        { length: getDaysInMonth(first) },
                        (_, day) => {
                          const date = `${key}-${String(day + 1).padStart(2, "0")}`;
                          return (
                            <View key={date} style={styles.dotCell}>
                              <View
                                style={[
                                  styles.dot,
                                  trained.has(date) && styles.dotTrained,
                                  date === today && styles.dotToday,
                                ]}
                              />
                            </View>
                          );
                        },
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  card: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 20,
    padding: 16,
  },
  stat: {
    flex: 1,
  },
  summary: {
    marginVertical: 16,
  },
  year: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 18,
    fontWeight: 600,
  },
  miniMonth: {
    width: "31.5%",
    padding: 10,
    borderRadius: 14,
    marginBottom: 10,
  },
  disabled: {
    opacity: 0.4,
  },
  dotCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    padding: 1,
  },
  dot: {
    flex: 1,
    borderRadius: 3,
    backgroundColor: c.raised,
  },
  dotTrained: {
    backgroundColor: c.accent,
  },
  dotToday: {
    borderWidth: 1,
    borderColor: c.ink,
  },
}));
