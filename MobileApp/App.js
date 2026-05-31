import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import ThemeToggleButton from "./src/components/ThemeToggleButton";
import { getAppTheme } from "./src/lib/theme";
import AppNavigator from "./src/navigation/AppNavigator";
import { useAuthStore } from "./src/store/useAuthStore";
import { useThemeStore } from "./src/store/useThemeStore";

export default function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;
  const statusBarStyle = getAppTheme(theme).statusBarStyle;

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    // notifications disabled for Expo Go; keep simple in-app banner
  }, []);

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
