import { Image, StyleSheet, Text, View } from "react-native";
import { getInitials } from "../lib/users";
import { getAppTheme } from "../lib/theme";
import { useThemeStore } from "../store/useThemeStore";

export default function Avatar({ user, size = 52 }) {
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

  if (user?.profilePic) {
    return <Image source={{ uri: user.profilePic }} style={[styles.image, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surface }]} />;
  }

  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }]}>
      <Text style={[styles.initials, { color: colors.onPrimary }]}>{getInitials(user)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 18,
    fontWeight: "700",
  },
});
