import { useDailyReset } from "@/hooks/useDailyReset";
import { Stack } from "expo-router";

export default function RootStack() {
  // Here rather than on the welcome screen, so it runs whichever screen opens.
  useDailyReset();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
