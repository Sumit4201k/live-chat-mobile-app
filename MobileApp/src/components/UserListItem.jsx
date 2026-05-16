import { Pressable, StyleSheet, Text, View } from "react-native";
import Avatar from "./Avatar";
import { getDisplayName, getEmail } from "../lib/users";

export default function UserListItem({ user, isOnline, unreadCount = 0, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.avatarWrap}>
        <Avatar user={user} />
        <View style={[styles.dot, isOnline ? styles.online : styles.offline]} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.name} numberOfLines={1}>
          {getDisplayName(user)}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {isOnline ? "Online now" : getEmail(user)}
        </Text>
      </View>
      {unreadCount ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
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
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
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
    borderColor: "#0f172a",
  },
  online: {
    backgroundColor: "#22c55e",
  },
  offline: {
    backgroundColor: "#475569",
  },
  copy: {
    flex: 1,
  },
  badge: {
    minWidth: 28,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#0891b2",
    alignItems: "center",
  },
  badgeText: {
    color: "#ecfeff",
    fontSize: 12,
    fontWeight: "800",
  },
  name: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "700",
  },
  meta: {
    marginTop: 3,
    color: "#94a3b8",
    fontSize: 13,
  },
});
