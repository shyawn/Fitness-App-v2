import "../global.css";
import { useLayoutEffect } from "react";
import { Provider } from "react-redux";
import { persistor, store } from "@/store/store";
import { PersistGate } from "redux-persist/integration/react";
import { ActivityIndicator, View } from "react-native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetProvider } from "@/components/common/BottomSheetComp";
import { useColors, useTheme } from "@/constants/theme";

function ThemedApp() {
  const theme = useTheme();
  const colors = useColors();

  // Switches every className colour, and the keyboard and system dialogs.
  useLayoutEffect(() => colorScheme.set(theme), [theme]);

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: colors.canvas }}
    >
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <BottomSheetProvider>
        <PersistGate
          persistor={persistor}
          loading={
            <View style={{ flex: 1, justifyContent: "center" }}>
              <ActivityIndicator size="large" color={colors.accentInk} />
            </View>
          }
        >
          <Slot />
        </PersistGate>
      </BottomSheetProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemedApp />
    </Provider>
  );
}
