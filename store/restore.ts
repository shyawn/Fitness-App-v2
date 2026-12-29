import { createAction } from "@reduxjs/toolkit";
import type { BackupData } from "@/utils/backup";

export const restoreBackup = createAction<BackupData>("backup/restore");
