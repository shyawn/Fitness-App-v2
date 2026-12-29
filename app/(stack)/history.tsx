import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { format, parseISO } from "date-fns";
import * as Clipboard from "expo-clipboard";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import BaseModal from "@/components/common/BaseModal";
import Calendar from "@/components/common/Calendar";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";
import {
  filterByRange,
  groupByDate,
  groupSetsByWeight,
  sessionsToText,
} from "@/utils/history";

type RangeEnd = "from" | "to";

export default function History() {
  const entries = useSelector((state: RootState) => state.history.entries);
  const sessions = useMemo(() => groupByDate(entries), [entries]);

  const [picked, setPicked] = useState<{ from?: string; to?: string }>({});
  const [editing, setEditing] = useState<RangeEnd | null>(null);
  // "range" or a session's date, while its button says "Copied".
  const [copied, setCopied] = useState<string | null>(null);

  // Until a date is picked, the range covers every session.
  const today = format(new Date(), "yyyy-MM-dd");
  const range = {
    from: picked.from ?? sessions[sessions.length - 1]?.date ?? today,
    to: picked.to ?? today,
  };
  const inRange = filterByRange(sessions, range.from, range.to);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copy = async (toCopy: typeof sessions, key: string) => {
    const ok = await Clipboard.setStringAsync(sessionsToText(toCopy));
    if (ok) setCopied(key);
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>
          Workout History
        </Text>

        {sessions.length > 0 && (
          <View className="mt-10 gap-3">
            <View className="flex-row gap-3">
              {(["from", "to"] as const).map((end) => (
                <TouchableOpacity
                  key={end}
                  className="flex-1 p-3 rounded-lg border-[1px] border-[#D7D7D7] bg-white"
                  onPress={() => setEditing(end)}
                >
                  <Text style={[Typography.smallBody, styles.label]}>
                    {end === "from" ? "From" : "To"}
                  </Text>
                  <Text style={Typography.body}>
                    {format(parseISO(range[end]), "d MMM yyyy")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <BaseButton
              text={
                copied === "range"
                  ? "Copied"
                  : inRange.length === 0
                    ? "No sessions in these dates"
                    : `Copy ${inRange.length} ${inRange.length === 1 ? "session" : "sessions"}`
              }
              disabled={inRange.length === 0}
              onPress={() => copy(inRange, "range")}
            />
          </View>
        )}

        <FlatList
          className="mt-6"
          data={inRange}
          keyExtractor={(session) => session.date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text className="text-center" style={Typography.body}>
              {sessions.length === 0
                ? "No history yet. Sets you tick off will show up here."
                : "Nothing here. Try different dates."}
            </Text>
          }
          renderItem={({ item: session }) => (
            <View style={styles.card}>
              <View className="flex-row justify-between items-center">
                <Text style={[Typography.body, styles.date]}>
                  {format(parseISO(session.date), "EEE, d MMM yyyy")}
                </Text>
                <TouchableOpacity
                  className="bg-[#404040] rounded-full px-3 py-1"
                  hitSlop={8}
                  onPress={() => copy([session], session.date)}
                >
                  <Text className="text-xs text-white">
                    {copied === session.date ? "Copied" : "Copy"}
                  </Text>
                </TouchableOpacity>
              </View>
              {session.items.map((entry) => (
                <View
                  key={entry.workoutId}
                  className="flex-row justify-between gap-3 mt-2"
                >
                  <Text className="flex-1 capitalize" style={Typography.body}>
                    {entry.name}
                  </Text>
                  <View className="items-end">
                    {groupSetsByWeight(entry.sets).map((group, idx) => (
                      <Text key={idx} style={Typography.body}>
                        {group.weight} kg · {group.reps}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}
        />
      </View>

      <BaseModal
        visible={editing !== null}
        setVisible={() => setEditing(null)}
        modalContent={
          editing && (
            <View className="w-full gap-4">
              <Text className="text-center" style={Typography.largeBody}>
                {editing === "from" ? "From" : "To"}
              </Text>
              <Calendar
                value={range[editing]}
                min={editing === "to" ? range.from : undefined}
                max={editing === "from" ? range.to : today}
                marked={new Set(sessions.map((session) => session.date))}
                onSelect={(date) => {
                  setPicked((prev) => ({ ...prev, [editing]: date }));
                  setEditing(null);
                }}
              />
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#f8f8f8",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#D7D7D7",
    padding: 16,
    marginBottom: 12,
  },
  date: {
    fontWeight: 700,
  },
  label: {
    color: "#999",
    marginBottom: 4,
  },
});
