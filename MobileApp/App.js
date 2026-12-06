import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, AppState, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import ThemeToggleButton from "./src/components/ThemeToggleButton";
import { disconnectSocket } from "./src/lib/socket";
import { getAppTheme } from "./src/lib/theme";
import AppNavigator from "./src/navigation/AppNavigator";
import { useAuthStore } from "./src/store/useAuthStore";
import { useChatStore } from "./src/store/useChatStore";
import { useThemeStore } from "./src/store/useThemeStore";

export default function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const connectSocket = useAuthStore((state) => state.connectSocket);
  const authUser = useAuthStore((state) => state.authUser);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;
  const statusBarStyle = getAppTheme(theme).statusBarStyle;
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (appState.current === "active" && nextAppState.match(/inactive|background/)) {
        useChatStore.getState().cleanupRealtimeMessages();
        disconnectSocket();
      } else if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active" &&
        authUser
      ) {
        connectSocket();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [authUser, connectSocket]);

  return (
    <SafeAreaProvider>
      <StatusBar style={statusBarStyle} />
      <View style={[styles.root, { backgroundColor: colors.background }]}> 
        <ThemeToggleButton />
        {isCheckingAuth ? (
          <View style={[styles.loader, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primaryStrong} />
          </View>
        ) : (
          <AppNavigator />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
