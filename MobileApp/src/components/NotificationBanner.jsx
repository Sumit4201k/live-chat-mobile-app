import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { navigationRef } from "../lib/navigation";
import { useChatStore } from "../store/useChatStore";

export default function NotificationBanner() {
  const incomingNotification = useChatStore((state) => state.incomingNotification);
  const clearIncomingNotification = useChatStore((state) => state.clearIncomingNotification);
  const markConversationAsRead = useChatStore((state) => state.markConversationAsRead);
  const setSelectedUser = useChatStore((state) => state.setSelectedUser);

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
        <Pressable onPress={handleOpenChat} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Text style={styles.title} numberOfLines={1}>
            {incomingNotification.title}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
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
    backgroundColor: "#155e75",
    borderWidth: 1,
    borderColor: "#67e8f9",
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
    color: "#ecfeff",
    fontSize: 15,
    fontWeight: "800",
  },
  body: {
    marginTop: 4,
    color: "#cffafe",
    fontSize: 13,
    lineHeight: 18,
  },
});
