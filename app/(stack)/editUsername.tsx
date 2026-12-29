import { themed, useColors } from "@/constants/theme";
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "@/constants/typography";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRouter } from "expo-router";
import { updateUsername } from "@/store/profile/profileSlice";

export default function EditUsername() {
  const colors = useColors();
  const styles = useStyles();
  const { username } = useSelector((state: RootState) => state.profile);
  const [isFocus, setIsFocus] = useState(false);
  const [adjustedName, setAdjustedName] = useState(username ?? "");

  const dispatch = useDispatch();
  const router = useRouter();

  const handleSave = () => {
    dispatch(updateUsername(adjustedName));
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
              <View>
                <Text style={[Typography.header, styles.header]}>
                  Edit name
                </Text>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  isFocus && { borderColor: colors.accentInk, borderWidth: 1.5 },
                ]}
              >
                <TextInput
                  placeholder={username ?? ""}
                  value={adjustedName}
                  keyboardType="default"
                  onChangeText={(text) => setAdjustedName(text)}
                  autoFocus
                  onFocus={() => setIsFocus(true)}
                  onBlur={() => setIsFocus(false)}
                />
              </View>
            </View>

            <View className="my-4">
              <BaseButton text="Save" onPress={handleSave} />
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
  inputContainer: {
    marginTop: 30,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.line,
    padding: 10,
  },
}));
