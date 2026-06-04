import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAppTheme } from "../lib/theme";
import { navigationRef } from "../lib/navigation";
import { useChatStore } from "../store/useChatStore";
import { useThemeStore } from "../store/useThemeStore";

export default function NotificationBanner() {
  const incomingNotification = useChatStore((state) => state.incomingNotification);
  const clearIncomingNotification = useChatStore((state) => state.clearIncomingNotification);
  const markConversationAsRead = useChatStore((state) => state.markConversationAsRead);
  const setSelectedUser = useChatStore((state) => state.setSelectedUser);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

  useEffect(() => {
    if (!incomingNotification?.id) {
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      clearIncomingNotification();
    }, 4500);

    return () => clearTimeout(timeoutId);
  }, [clearIncomingNotification, incomingNotification?.id]);

  if (!incomingNotification) {
    return null;
  }

  const handleOpenChat = () => {
    const user = incomingNotification.user;

    clearIncomingNotification();
    markConversationAsRead(incomingNotification.senderId);

    if (!user?._id || !navigationRef.isReady()) {
      return;
    }

    setSelectedUser(user);
    navigationRef.navigate("Chat", { user });
  };

  return (
    <SafeAreaView pointerEvents="box-none" style={styles.safeArea}>
      <View pointerEvents="box-none" style={styles.container}>
        <Pressable onPress={handleOpenChat} style={({ pressed }) => [styles.card, { backgroundColor: colors.primary, borderColor: colors.primaryStrong }, pressed && styles.pressed]}>
          <Text style={[styles.title, { color: colors.onPrimary }]} numberOfLines={1}>
            {incomingNotification.title}
          </Text>
          <Text style={[styles.body, { color: colors.primarySoft }]} numberOfLines={2}>
            {incomingNotification.body}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  card: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  pressed: {
    opacity: 0.9,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
  },
  body: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
});
