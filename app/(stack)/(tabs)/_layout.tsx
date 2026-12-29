import { Tabs } from "expo-router";
import TabBar from "@/components/common/TabBar";
import { useColors } from "@/constants/theme";

export default function TabLayout() {
  const colors = useColors();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Slides and fades a little towards the tab being opened.
        animation: "shift",
        sceneStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="myPlan" options={{ title: "Workouts" }} />
      <Tabs.Screen name="workouts" options={{ title: "Exercises" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
