import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/common/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useStore } from "react-redux";
import { format } from "date-fns";
import BackIcon from "@/components/common/BackIcon";
import BaseButton from "@/components/common/BaseButton";
import ConfirmModal from "@/components/common/ConfirmModal";
import { Typography } from "@/constants/typography";
import { restoreBackup } from "@/store/restore";
import { persistor, RootState } from "@/store/store";
import { Backup, createBackup, parseBackup } from "@/utils/backup";
import { pickJsonFile, shareBackupFile } from "@/utils/backupFile";

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export default function BackupScreen() {
  const dispatch = useDispatch();
  const store = useStore<RootState>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<Backup | null>(null);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch (error) {
      setMessage(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const handleBackup = () =>
    run(async () => {
      const now = new Date();
      await shareBackupFile(
        `fitness-backup-${format(now, "yyyy-MM-dd-HHmm")}.json`,
        createBackup(store.getState(), now),
      );
    });

  const handlePick = () =>
    run(async () => {
      const text = await pickJsonFile();
      if (text !== null) setPending(parseBackup(text));
    });

  const handleRestore = () =>
    run(async () => {
      if (!pending) return;
      dispatch(restoreBackup(pending.data));
      setPending(null);
      await persistor.flush();
      setMessage(`Restored ${pending.data.workout.length} exercises.`);
    });

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6">
        <BackIcon />
        <Text style={[Typography.subheader, styles.header]}>
          Backup & Restore
        </Text>

        <View className="mt-10 gap-3">
          <BaseButton
            text="Back up now"
            icon="cloud-upload-outline"
            disabled={busy}
            onPress={handleBackup}
          />
          <Text className="px-1 text-[13px] leading-5 text-muted">
            Saves a copy of your exercises, history, food, water, weight and
            profile. Keep it somewhere off this phone, such as Google Drive or
            Telegram.
          </Text>
        </View>

        <View className="mt-10 gap-3">
          <BaseButton
            text="Restore from file"
            icon="cloud-download-outline"
            disabled={busy}
            onPress={handlePick}
          />
          <Text className="px-1 text-[13px] leading-5 text-muted">
            Replaces everything in the app, including your history. You'll be
            asked to confirm first.
          </Text>
        </View>

        {message !== "" && (
          <Text className="mt-6 text-center" style={Typography.body}>
            {message}
          </Text>
        )}
      </View>

      <ConfirmModal
        visible={pending !== null}
        title="Restore backup?"
        message={
          pending
            ? `This backup is from ${format(new Date(pending.createdAt), "d MMM yyyy, HH:mm")} and has ${pending.data.workout.length} exercises. It will replace everything in the app now${pending.data.history ? ", including your workout history" : ", except your workout history, which this older backup doesn't include"}.${pending.data.daily ? "" : " Your food, water and weight records are kept, as this backup doesn't have any."}`
            : ""
        }
        confirmText="Restore"
        cancelText="Cancel"
        destructive
        onConfirm={handleRestore}
        onCancel={() => setPending(null)}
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
});
