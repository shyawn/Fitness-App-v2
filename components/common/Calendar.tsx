import { themed, useColors } from "@/constants/theme";
import React, { useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { Text } from "@/components/common/AppText";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  addMonths,
  format,
  getDay,
  getDaysInMonth,
  parseISO,
  setDate,
  startOfMonth,
} from "date-fns";
import { Typography } from "@/constants/typography";

interface CalendarProps {
  value: string; // yyyy-MM-dd
  min?: string; // earlier days can't be picked
  max: string; // later days can't be picked
  marked: Set<string>; // days shown filled in, for a workout done
  onSelect: (date: string) => void;
  initialMonth?: string; // yyyy-MM, or the month of value
  onMonthChange?: (month: string) => void;
}

const Calendar = ({
  value,
  min = "",
  max,
  marked,
  onSelect,
  initialMonth = value,
  onMonthChange,
}: CalendarProps) => {
  const colors = useColors();
  const styles = useStyles();
  const [month, setMonth] = useState(() => startOfMonth(parseISO(initialMonth)));
  const changeMonth = (step: number) => {
    const next = addMonths(month, step);
    setMonth(next);
    onMonthChange?.(format(next, "yyyy-MM"));
  };
  const isFirstMonth = format(month, "yyyy-MM") <= min.slice(0, 7);
  const isLastMonth = format(month, "yyyy-MM") >= max.slice(0, 7);

  return (
    <View className="w-full">
      <View className="flex-row items-center justify-between mb-3">
        <TouchableOpacity
          accessibilityLabel="Previous month"
          hitSlop={12}
          disabled={isFirstMonth}
          onPress={() => changeMonth(-1)}
        >
          <Ionicons
            name="chevron-back"
            size={20}
            color={isFirstMonth ? colors.line : colors.accentInk}
          />
        </TouchableOpacity>
        <Text style={[Typography.largeBody, styles.month]}>
          {format(month, "MMMM yyyy")}
        </Text>
        <TouchableOpacity
          accessibilityLabel="Next month"
          hitSlop={12}
          disabled={isLastMonth}
          onPress={() => changeMonth(1)}
        >
          <Ionicons
            name="chevron-forward"
            size={20}
            color={isLastMonth ? colors.line : colors.accentInk}
          />
        </TouchableOpacity>
      </View>

      <View className="flex-row flex-wrap">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <Text key={day} style={[styles.cell, styles.weekday]}>
            {day}
          </Text>
        ))}
        {Array.from({ length: getDay(month) }, (_, idx) => (
          <View key={`blank-${idx}`} style={styles.cell} />
        ))}
        {Array.from({ length: getDaysInMonth(month) }, (_, idx) => {
          const date = format(setDate(month, idx + 1), "yyyy-MM-dd");
          const isSelected = date === value;
          const isDisabled = date < min || date > max;
          const isMarked = marked.has(date);
          return (
            <TouchableOpacity
              key={date}
              accessibilityLabel={isMarked ? `${date}, workout done` : date}
              style={styles.cell}
              disabled={isDisabled}
              onPress={() => onSelect(date)}
            >
              <View
                style={[
                  styles.day,
                  isMarked && styles.marked,
                  isDisabled && styles.disabled,
                  isDisabled && isMarked && styles.markedDisabled,
                  isSelected && styles.selected,
                ]}
              >
                <Text
                  style={[
                    Typography.body,
                    isMarked && styles.markedText,
                    isDisabled && styles.disabledText,
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const useStyles = themed((c) => ({
  month: {
    fontWeight: 600,
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: 3,
  },
  weekday: {
    fontSize: 11,
    color: c.muted,
    textAlign: "center",
  },
  day: {
    width: "86%",
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: c.raised,
    alignItems: "center",
    justifyContent: "center",
  },
  selected: {
    borderColor: c.ink,
  },
  marked: {
    backgroundColor: c.accent,
  },
  markedText: {
    color: c.onAccent,
    fontWeight: 700,
  },
  disabled: {
    backgroundColor: "transparent",
  },
  markedDisabled: {
    backgroundColor: c.accentSoft,
  },
  disabledText: {
    color: c.faint,
  },
}));

export default Calendar;
