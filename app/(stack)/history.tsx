import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { format, parseISO } from "date-fns";
import BackIcon from "@/components/common/BackIcon";
import { Typography } from "@/constants/typography";
import { RootState } from "@/store/store";
import { groupByDate, groupSetsByWeight } from "@/utils/history";

export default function History() {
  const entries = useSelector((state: RootState) => state.history.entries);
  const sessions = useMemo(() => groupByDate(entries), [entries]);

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>
          Workout History
        </Text>

        <FlatList
          className="mt-10"
          data={sessions}
          keyExtractor={(session) => session.date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text className="text-center" style={Typography.body}>
              No history yet. Sets you tick off will show up here.
            </Text>
          }
          renderItem={({ item: session }) => (
            <View style={styles.card}>
              <Text style={[Typography.body, styles.date]}>
                {format(parseISO(session.date), "EEE, d MMM yyyy")}
              </Text>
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
});
