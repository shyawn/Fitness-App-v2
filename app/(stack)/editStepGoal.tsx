import { themed, useColors } from "@/constants/theme";
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackIcon from "@/components/common/BackIcon";
import { Typography } from "@/constants/typography";
import { CircularProgress } from "react-native-circular-progress";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRouter } from "expo-router";
import { updateStepGoal } from "@/store/profile/profileSlice";

export default function EditStepGoal() {
  const colors = useColors();
  const styles = useStyles();
  const { stepGoal } = useSelector((state: RootState) => state.profile);
  const [isFocus, setIsFocus] = useState(false);
  const [adjustedStep, setAdjustedStep] = useState(stepGoal.toString());

  const notChanged = stepGoal.toString() === adjustedStep;
  const dispatch = useDispatch();
  const router = useRouter();

  const handleSave = () => {
    dispatch(updateStepGoal(Number(adjustedStep)));
    router.back();
  };

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 5}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 px-6 justify-between">
            <BackIcon />

            <View>
              <Text style={[Typography.header, styles.header]}>
                Edit Step Goal
              </Text>

              <View className="border-[1px] border-line py-3 px-6 rounded-xl my-8 flex flex-row justify-between">
                <CircularProgress
                  size={80}
                  width={4}
                  fill={50}
                  tintColor={colors.ink}
                  backgroundColor={colors.line}
                >
                  {() => (
                    <View
                      className="bg-raised"
                      style={styles.stepsContainer}
                    >
                      <Ionicons name="footsteps" color={colors.ink} size={24} />
                    </View>
                  )}
                </CircularProgress>

                <View className="flex-grow justify-center px-10">
                  <Text style={styles.subheader}>{adjustedStep}</Text>
                  <Text style={[Typography.body, styles.description]}>
                    Previous goal {stepGoal} steps
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  isFocus && { borderColor: colors.accentInk, borderWidth: 1.5 },
                ]}
              >
                <Text style={[Typography.smallBody, styles.inputDescription]}>
                  Daily Step Goal
                </Text>
                <TextInput
                  placeholder={stepGoal.toString()}
                  value={adjustedStep}
                  keyboardType="decimal-pad"
                  onChangeText={(text) => setAdjustedStep(text)}
                  autoFocus
                  onFocus={() => setIsFocus(true)}
                  onBlur={() => setIsFocus(false)}
                />
              </View>
            </View>

            <View className="flex flex-row justify-between gap-6 my-4">
              <TouchableOpacity
                className="rounded-full border border-faint w-[47%] py-5 flex items-center justify-center"
                onPress={() => setAdjustedStep(stepGoal.toString())}
              >
                <Text style={[Typography.largeBody, styles.revertText]}>
                  Revert
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`rounded-full ${
                  notChanged || adjustedStep === ""
                    ? "bg-raised"
                    : "bg-accent"
                } w-[47%] py-5 flex items-center justify-center`}
                disabled={notChanged || adjustedStep === ""}
                onPress={handleSave}
              >
                <Text style={[Typography.largeBody, styles.buttonText]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 100,
    fontWeight: 600,
  },
  buttonText: {
    fontWeight: 600,
    color: c.card,
  },
  stepsContainer: {
    borderRadius: 100,
    padding: 12,
    backgroundColor: c.raised,
  },
  subheader: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 2,
  },
  description: {
    color: c.muted,
    fontWeight: 500,
  },
  inputContainer: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.line,
    padding: 10,
    paddingBottom: 0,
  },
  inputDescription: {
    marginLeft: 4,
    color: c.muted,
    fontWeight: 600,
  },
  revertText: {
    fontWeight: 600,
  },
}));
