import { themed, useColors } from "@/constants/theme";
import { View, TouchableOpacity, ScrollView } from "react-native";
import { Text } from "@/components/common/AppText";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Typography } from "@/constants/typography";
import { formatJoinDate } from "@/utils";
import { profileSettings } from "@/constants";
import * as Application from "expo-application";
import { TAB_BAR_SPACE } from "@/components/common/TabBar";
import { useRouter } from "expo-router";
import { parseISO } from "date-fns";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

export default function Profile() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { username } = useSelector((state: RootState) => state.profile);

  const entries = useSelector((state: RootState) => state.history.entries);
  const firstDate = entries.map((entry) => entry.date).sort()[0];

  const groups = profileSettings
    .map((items) => items.filter((item) => !item.hidden))
    .filter((items) => items.length > 0);

  return (
    <SafeAreaView className="flex flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      >
        {/* header */}
        <View className="px-6 pt-8 pb-6">
          <Text className="font-bold" style={Typography.header}>
            Profile
          </Text>
          <Text className="text-lg text-muted mt-1">
            Manage your account and stats
          </Text>
        </View>

        {/* user info card */}
        <TouchableOpacity
          className="px-6 mb-6"
          activeOpacity={0.8}
          onPress={() => router.push("/editUsername")}
        >
          <View className="bg-card rounded-2xl p-6 border border-line">
            <View className="flex-row items-center">
              <View className="w-16 h-16 bg-raised rounded-full items-center justify-center mr-4">
                <Ionicons name="person-sharp" size={28} color={colors.accentInk} />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-semibold text-ink">
                  {username !== "" ? username : "User"}
                </Text>
                <Text className="text-sm text-muted mt-1">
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
            <View className="bg-card rounded-2xl border border-line p-4">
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
                        <Ionicons name={item.icon} size={20} color={colors.ink} />
                      </View>
                      <Text className="font-medium" style={Typography.body}>
                        {item.title}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={colors.muted}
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

const useStyles = themed((c) => ({
  settingsContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: c.line,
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
}));
