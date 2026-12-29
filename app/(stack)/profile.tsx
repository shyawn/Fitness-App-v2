import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Typography } from "@/constants/typography";
import { formatJoinDate } from "@/utils";
import { profileSettings } from "@/constants";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import { parseISO } from "date-fns";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

export default function Profile() {
  const router = useRouter();
  const { username } = useSelector((state: RootState) => state.profile);

  const entries = useSelector((state: RootState) => state.history.entries);
  const firstDate = entries.map((entry) => entry.date).sort()[0];

  const groups = profileSettings
    .map((items) => items.filter((item) => !item.hidden))
    .filter((items) => items.length > 0);

  return (
    <SafeAreaView className="flex flex-1">
      <ScrollView className="flex-1">
        {/* header */}
        <View className="px-6 pt-8 pb-6">
          <Text className="font-bold" style={Typography.header}>
            Profile
          </Text>
          <Text className="text-lg text-gray-600 mt-1">
            Manage your account and stats
          </Text>
        </View>

        {/* user info card */}
        <TouchableOpacity
          className="px-6 mb-6"
          activeOpacity={0.8}
          onPress={() => router.push("/editUsername")}
        >
          <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <View className="flex-row items-center">
              <View className="w-16 h-16 bg-[#999] rounded-full items-center justify-center mr-4">
                <Ionicons name="person-sharp" size={28} color="#fff" />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-semibold text-gray-900">
                  {username !== "" ? username : "User"}
                </Text>
                <Text className="text-sm text-gray-500 mt-1">
                  {firstDate
                    ? `Training since ${formatJoinDate(parseISO(firstDate))}`
                    : "Tap to edit your name"}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {groups.map((items) => (
          <View key={items[0].title} className="px-6 mb-6">
            <View className="bg-[#f8f8f8] rounded-2xl shadow-md border border-gray-100 p-4">
              {items.map((item, idx) => (
                <View
                  key={item.title}
                  style={[
                    styles.settingsContainer,
                    idx === 0 && {
                      paddingTop: 0,
                    },
                    idx === items.length - 1 && {
                      borderBottomWidth: 0,
                      paddingBottom: 0,
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={styles.buttonContainer}
                    onPress={() => {
                      if (item.route) router.push(item.route);
                    }}
                  >
                    <View className="flex-row items-center">
                      <View style={[styles.iconContainer]}>
                        <Ionicons name={item.icon} size={20} color="#404040" />
                      </View>
                      <Text className="font-medium" style={Typography.body}>
                        {item.title}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ))}

        <Text style={[Typography.smallBody, styles.versionText]}>
          VERSION {Application.nativeApplicationVersion}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  settingsContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#c1c1c1",
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  versionText: {
    textAlign: "center",
    fontSize: 10,
    marginBottom: 20,
  },
});
