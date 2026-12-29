import { useDailyReset } from "@/hooks/useDailyReset";
import { useColors } from "@/constants/theme";
import { Stack } from "expo-router";

export default function RootStack() {
  // Here rather than on the welcome screen, so it runs whichever screen opens.
  useDailyReset();
  const colors = useColors();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
      <Stack.Screen
        name="calendar"
        options={{ animation: "slide_from_bottom" }}
      />
    </Stack>
  );
}
