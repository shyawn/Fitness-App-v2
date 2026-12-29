import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

export const shareBackupFile = async (fileName: string, text: string) => {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(
      new Blob([text], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  file.write(text);
  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "Save backup",
  });
};

// Returns null if the user cancels.
export const pickJsonFile = async (): Promise<string | null> => {
  // No type filter: Android file apps often don't label .json files correctly,
  // which would grey out a valid file. The caller checks the contents.
  const result = await DocumentPicker.getDocumentAsync({
    type: "*/*",
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;

  const [asset] = result.assets;
  return asset.file ? asset.file.text() : new File(asset.uri).text();
};
