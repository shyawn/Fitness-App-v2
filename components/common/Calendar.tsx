import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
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
  marked: Set<string>; // days shown with a dot
  onSelect: (date: string) => void;
}

const Calendar = ({ value, min = "", max, marked, onSelect }: CalendarProps) => {
  const [month, setMonth] = useState(() => startOfMonth(parseISO(value)));
  const isFirstMonth = format(month, "yyyy-MM") <= min.slice(0, 7);
  const isLastMonth = format(month, "yyyy-MM") >= max.slice(0, 7);

  return (
    <View className="w-full">
      <View className="flex-row items-center justify-between mb-3">
        <TouchableOpacity
          accessibilityLabel="Previous month"
          hitSlop={12}
          disabled={isFirstMonth}
          onPress={() => setMonth((prev) => addMonths(prev, -1))}
        >
          <Ionicons
            name="chevron-back"
            size={20}
            color={isFirstMonth ? "#D7D7D7" : "#404040"}
          />
        </TouchableOpacity>
        <Text style={[Typography.largeBody, styles.month]}>
          {format(month, "MMMM yyyy")}
        </Text>
        <TouchableOpacity
          accessibilityLabel="Next month"
          hitSlop={12}
          disabled={isLastMonth}
          onPress={() => setMonth((prev) => addMonths(prev, 1))}
        >
          <Ionicons
            name="chevron-forward"
            size={20}
            color={isLastMonth ? "#D7D7D7" : "#404040"}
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
          return (
            <TouchableOpacity
              key={date}
              accessibilityLabel={date}
              style={styles.cell}
              disabled={isDisabled}
              onPress={() => onSelect(date)}
            >
              <View style={[styles.day, isSelected && styles.selected]}>
                <Text
                  style={[
                    Typography.body,
                    isDisabled && styles.disabledText,
                    isSelected && styles.selectedText,
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
              <View style={[styles.dot, marked.has(date) && styles.marked]} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  month: {
    fontWeight: 600,
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: 2,
  },
  weekday: {
    fontSize: 11,
    color: "#999",
    textAlign: "center",
  },
  day: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  selected: {
    backgroundColor: "#404040",
  },
  selectedText: {
    color: "white",
  },
  disabledText: {
    color: "#D7D7D7",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  marked: {
    backgroundColor: "#f43f5e",
  },
});

export default Calendar;
