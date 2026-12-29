import { themed } from "@/constants/theme";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "@/components/common/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import { REGEX } from "@/constants/regex";
import { Typography } from "@/constants/typography";
import { deleteFood, saveFood } from "@/store/daily/dailySlice";
import { RootState } from "@/store/store";
import { getParamValue } from "@/utils";
import { toDateKey } from "@/utils/daily";

const FIELDS = [
  { key: "calories", label: "Calories (kcal)" },
  { key: "protein", label: "Protein (g)" },
  { key: "carbs", label: "Carbs (g)" },
  { key: "fats", label: "Fats (g)" },
] as const;

type Amounts = Record<(typeof FIELDS)[number]["key"], string>;

export default function AddFood() {
  const styles = useStyles();
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const id = getParamValue(params.id);
  const existing = useSelector((state: RootState) =>
    state.daily.foods.find((food) => food.id === id),
  );

  const [name, setName] = useState(existing?.name ?? "");
  const [amounts, setAmounts] = useState<Amounts>({
    calories: existing ? String(existing.calories) : "",
    protein: existing ? String(existing.protein) : "",
    carbs: existing ? String(existing.carbs) : "",
    fats: existing ? String(existing.fats) : "",
  });

  const canSave = FIELDS.some(({ key }) => Number(amounts[key]) > 0);

  const handleSave = () => {
    dispatch(
      saveFood({
        id: existing?.id ?? Date.now().toString(),
        date:
          existing?.date ?? (getParamValue(params.date) || toDateKey(new Date())),
        name: name.trim() || "Food",
        calories: Number(amounts.calories),
        protein: Number(amounts.protein),
        carbs: Number(amounts.carbs),
        fats: Number(amounts.fats),
      }),
    );
    router.back();
  };

  const handleDelete = () => {
    dispatch(deleteFood(id));
    router.back();
  };

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex-1 px-6">
          <BackIcon />
          <Text style={[Typography.subheader, styles.header]}>
            {existing ? "Edit Food" : "Add Food"}
          </Text>

          <ScrollView
            className="mt-10"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={[Typography.body, styles.label]}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Chicken rice"
              value={name}
              onChangeText={setName}
            />

            {FIELDS.map(({ key, label }) => (
              <View key={key} className="mt-4">
                <Text style={[Typography.body, styles.label]}>{label}</Text>
                <TextInput
                  style={styles.input}
                  accessibilityLabel={label}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  value={amounts[key]}
                  onChangeText={(text) => {
                    if (text === "" || REGEX.DECIMAL.test(text)) {
                      setAmounts((prev) => ({ ...prev, [key]: text }));
                    }
                  }}
                />
              </View>
            ))}

            <View className="my-6 gap-3">
              <BaseButton text="Save" disabled={!canSave} onPress={handleSave} />
              {existing && (
                <TouchableOpacity className="py-3" onPress={handleDelete}>
                  <Text className="text-center text-danger font-semibold">
                    Delete food
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = themed((c) => ({
  header: {
    marginTop: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  label: {
    fontWeight: 600,
    marginBottom: 6,
  },
  input: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 8,
    padding: 12,
    color: c.ink,
  },
}));
