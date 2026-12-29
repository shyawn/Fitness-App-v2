import { themed, useColors } from "@/constants/theme";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/common/AppText";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "@/constants/typography";
import BackIcon from "@/components/common/BackIcon";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { format, parse } from "date-fns";
import { FEATURES } from "@/constants";

export default function PersonalDetails() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { weightGoal, currentWeight, height, dob, gender, stepGoal } =
    useSelector((state: RootState) => state.profile);

  const birthday = dob
    ? format(parse(dob, "yyyy-MM-dd", new Date()), "dd/MM/yyyy")
    : "Not set";

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>
          Personal Details
        </Text>

        <TouchableOpacity
          className=" mt-10"
          style={styles.container}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityHint="Changes your goal weight"
          onPress={() =>
            router.push({ pathname: "/editWeight", params: { type: "goal" } })
          }
        >
          <View>
            <Text style={Typography.body}>Goal Weight</Text>
            <Text style={[Typography.body, styles.subheader]}>
              {weightGoal} kg
            </Text>
          </View>

          <View className="w-7 h-7 items-center justify-center bg-accent rounded-full">
            <Ionicons name="pencil-outline" color={colors.onAccent} size={14} />
          </View>
        </TouchableOpacity>

        <View
          className=" mt-4"
          style={[styles.container, styles.metricOuterContainer]}
        >
          <View className="w-full">
            <TouchableOpacity
              style={styles.innerContainer}
              activeOpacity={0.6}
              onPress={() => router.push("/editWeight")}
            >
              <View style={styles.metricContainer}>
                <Text style={Typography.body}>Current Weight</Text>
                <Text style={[Typography.body, styles.subheader]}>
                  {currentWeight} kg
                </Text>
              </View>
              <Ionicons name="pencil-outline" color={colors.muted} size={14} />
            </TouchableOpacity>

            <View style={styles.divider} />
          </View>

          <View className="w-full">
            <TouchableOpacity
              style={styles.innerContainer}
              activeOpacity={0.6}
              onPress={() => router.push("/editHeight")}
            >
              <View style={styles.metricContainer}>
                <Text style={Typography.body}>Height</Text>
                <Text style={[Typography.body, styles.subheader]}>
                  {height} cm
                </Text>
              </View>
              <Ionicons name="pencil-outline" color={colors.muted} size={14} />
            </TouchableOpacity>

            <View style={styles.divider} />
          </View>

          <View className="w-full">
            <TouchableOpacity
              style={styles.innerContainer}
              activeOpacity={0.6}
              onPress={() => router.push("/editBirthday")}
            >
              <View style={styles.metricContainer}>
                <Text style={Typography.body}>Date of birth</Text>
                <Text style={[Typography.body, styles.subheader]}>
                  {birthday}
                </Text>
              </View>
              <Ionicons name="pencil-outline" color={colors.muted} size={14} />
            </TouchableOpacity>

            <View style={styles.divider} />
          </View>

          <View className="w-full">
            <TouchableOpacity
              style={styles.innerContainer}
              activeOpacity={0.6}
              onPress={() => router.push("/editGender")}
            >
              <View style={styles.metricContainer}>
                <Text style={Typography.body}>Gender</Text>
                <Text style={[Typography.body, styles.subheader]}>
                  {gender || "Not set"}
                </Text>
              </View>
              <Ionicons name="pencil-outline" color={colors.muted} size={14} />
            </TouchableOpacity>
          </View>

          {FEATURES.steps && (
            <View className="w-full">
              <View style={styles.divider} />
              <TouchableOpacity
                style={styles.innerContainer}
                activeOpacity={0.6}
                onPress={() => router.push("/editStepGoal")}
              >
                <View
                  style={[styles.metricContainer, { borderBottomWidth: 0 }]}
                >
                  <Text style={Typography.body}>Daily Step Goal</Text>
                  <Text style={[Typography.body, styles.subheader]}>
                    {stepGoal} steps
                  </Text>
                </View>
                <Ionicons name="pencil-outline" color={colors.muted} size={14} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  container: {
    backgroundColor: c.card,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: c.line,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subheader: {
    fontWeight: 700,
  },
  metricOuterContainer: {
    flexDirection: "column",
    width: "100%",
    alignItems: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 20,
  },
  innerContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  metricContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    flexGrow: 1,
    marginRight: 6,
  },
  divider: {
    height: 1,
    backgroundColor: c.line,
    width: "90%",
  },
}));
