import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getAppTheme } from "../lib/theme";
import { useThemeStore } from "../store/useThemeStore";

export default function ThemeToggleButton({ inline = false }) {
  const insets = useSafeAreaInsets();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const colors = getAppTheme(theme).colors;
  const isDark = theme === "dark";

  const animated = React.useRef(new Animated.Value(isDark ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(animated, {
      toValue: isDark ? 1 : 0,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [isDark, animated]);

  const sunOpacity = animated;
  const moonOpacity = Animated.subtract(1, animated);

  const ButtonInner = (
    <Animated.View style={[styles.iconWrap]}> 
      <Animated.View style={[styles.icon, { opacity: sunOpacity, position: "absolute" }]} pointerEvents="none">
        <Ionicons name="sunny" size={18} color={colors.onPrimary || colors.text} />
      </Animated.View>
      <Animated.View style={[styles.icon, { opacity: moonOpacity, position: "absolute" }]} pointerEvents="none">
        <Ionicons name="moon" size={18} color={colors.onPrimary || colors.text} />
      </Animated.View>
    </Animated.View>
  );

  const containerStyle = inline
    ? [styles.inlineContainer, { backgroundColor: colors.surface, borderColor: colors.border }]
    : [styles.wrap, { top: insets.top + 10, right: 16 }];

  const pressableStyle = ({ pressed }) => [
    inline ? styles.inlineButton : styles.button,
    { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: isDark ? "#000" : "#94a3b8" },
    pressed && styles.pressed,
  ];

  return (
    <View pointerEvents="box-none" style={containerStyle}>
      <Pressable onPress={toggleTheme} accessibilityRole="button" accessibilityLabel={isDark ? "Switch to light theme" : "Switch to dark theme"} style={pressableStyle}>
        {ButtonInner}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    zIndex: 50,
    elevation: 50,
  },
  inlineContainer: {
    alignSelf: "center",
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  inlineButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.86,
  },
  iconWrap: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});