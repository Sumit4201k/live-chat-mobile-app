import { Pressable, StyleSheet, Text, View } from "react-native";
import Avatar from "./Avatar";
import { getAppTheme } from "../lib/theme";
import { getDisplayName, getEmail } from "../lib/users";
import { useThemeStore } from "../store/useThemeStore";

export default function UserListItem({ user, isOnline, unreadCount = 0, onPress }) {
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
      <View style={styles.avatarWrap}>
        <Avatar user={user} />
        <View style={[styles.dot, { borderColor: colors.background }, isOnline ? { backgroundColor: colors.online } : { backgroundColor: colors.offline }]} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {getDisplayName(user)}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
          {isOnline ? "Online now" : getEmail(user)}
        </Text>
      </View>
      {unreadCount ? (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.badgeText, { color: colors.onPrimary }]}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.88,
  },
  avatarWrap: {
    position: "relative",
  },
  dot: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 12,
    height: 12,
    borderRadius: 999,
    borderWidth: 2,
  },
  copy: {
    flex: 1,
  },
  badge: {
    minWidth: 28,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: "center",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
  },
  meta: {
    marginTop: 3,
    fontSize: 13,
  },
});
