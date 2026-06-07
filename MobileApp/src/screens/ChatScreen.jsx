import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import MessageBubble from "../components/MessageBubble";
import ThemeToggleButton from "../components/ThemeToggleButton";
import { Ionicons } from "@expo/vector-icons";
import { getAppTheme } from "../lib/theme";
import { pickImageAsBase64 } from "../lib/imagePicker";
import { getDisplayName } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useThemeStore } from "../store/useThemeStore";

export default function ChatScreen({ navigation, route }) {
  const user = route.params?.user;
  const insets = useSafeAreaInsets();
  const authUser = useAuthStore((state) => state.authUser);
  const onlineUsers = useAuthStore((state) => state.onlineUsers);
  const messages = useChatStore((state) => state.messages);
  const isMessagesLoading = useChatStore((state) => state.isMessagesLoading);
  const setSelectedUser = useChatStore((state) => state.setSelectedUser);
  const markConversationAsRead = useChatStore((state) => state.markConversationAsRead);
  const getMessagesByUserId = useChatStore((state) => state.getMessagesByUserId);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const listRef = useRef(null);
  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!user?._id) return;

    setSelectedUser(user);
    markConversationAsRead(user._id);

    const loadConversation = async () => {
      try {
        await getMessagesByUserId(user._id);
      } catch (error) {
        Alert.alert("Could not load chat", error.message);
      }
    };

    loadConversation();

    return () => {
      setSelectedUser(null);
    };
  }, [markConversationAsRead, user?._id, setSelectedUser, getMessagesByUserId]);

  const handlePickImage = async () => {
    try {
      const nextImage = await pickImageAsBase64();
      if (nextImage) {
        setImagePreview(nextImage);
      }
    } catch (error) {
      Alert.alert("Image picker", error.message);
    }
  };

  const handleSend = async () => {
    if (!text.trim() && !imagePreview) {
      return;
    }

    setIsSending(true);

    try {
      await sendMessage({
        receiverId: user._id,
        text: text.trim(),
        image: imagePreview,
      });

      setText("");
      setImagePreview(null);
    } catch (error) {
      Alert.alert("Send failed", error.message);
    } finally {
      setIsSending(false);
    }
  };

  const isOnline = onlineUsers.includes(user?._id);
  const draftText = text.trim();

  useEffect(() => {
    if (isKeyboardVisible || draftText || messages.length) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [isKeyboardVisible, draftText, messages.length]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
            <Text style={[styles.backButtonText, { color: colors.text }]}>Back</Text>
          </Pressable>

          <View style={styles.headerUser}>
            <Avatar user={user} size={46} />
            <View style={styles.headerCopy}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>{getDisplayName(user)}</Text>
              <Text style={[styles.headerMeta, { color: colors.textMuted }]}>{isOnline ? "Online" : "Offline"}</Text>
            </View>
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item, index) => item._id || `${item.createdAt}-${index}`}
          contentContainerStyle={styles.messages}
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <MessageBubble message={item} isMine={String(item.senderId) === String(authUser?._id)} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>{isMessagesLoading ? "Loading conversation..." : "No messages yet"}</Text>
              {!isMessagesLoading ? <Text style={[styles.emptyText, { color: colors.textMuted }]}>Say hello to start the chat.</Text> : null}
            </View>
          }
        />

        {isKeyboardVisible && draftText ? (
          <View style={styles.draftWrap}>
            <Text style={[styles.draftLabel, { color: colors.primarySoft }]}>Draft</Text>
            <View style={[styles.draftBubble, { backgroundColor: colors.draft, borderColor: colors.draftBorder }]}>
              <Text style={[styles.draftText, { color: colors.onPrimary }]}>{draftText}</Text>
            </View>
          </View>
        ) : null}

        {imagePreview ? (
          <View style={[styles.previewWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Image source={{ uri: imagePreview }} style={[styles.preview, { backgroundColor: colors.inputBackground }]} />
            <Pressable onPress={() => setImagePreview(null)}>
              <Text style={[styles.removePreview, { color: colors.primarySoft }]}>Remove</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.inputRow, { paddingBottom: Math.max(insets.bottom, 12), backgroundColor: colors.background, borderTopWidth: isKeyboardVisible ? 1 : 0, borderTopColor: colors.border }]}>
          <Pressable onPress={handlePickImage} style={({ pressed }) => [styles.attachButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
            <Text style={[styles.attachText, { color: colors.text }]}>Photo</Text>
          </Pressable>

          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.textSoft}
            multiline
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
          />

          <Pressable onPress={handleSend} disabled={isSending} style={({ pressed }) => [styles.sendButton, { backgroundColor: colors.primary }, pressed && styles.pressed, isSending && styles.sendButtonDisabled]}>
            <Text style={[styles.sendText, { color: colors.onPrimary }]}>{isSending ? "..." : "Send"}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 74,
    paddingHorizontal: 14,
    paddingBottom: 0,
    borderBottomWidth: 1,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  backButtonText: {
    fontWeight: "700",
  },
  headerUser: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconPad: {
    padding: 8,
    borderRadius: 999,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  headerMeta: {
    marginTop: 2,
    fontSize: 13,
  },
  headerEmail: {
    marginTop: 2,
    fontSize: 12,
  },
  messages: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 120,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 8,
  },
  previewWrap: {
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preview: {
    width: 72,
    height: 72,
    borderRadius: 16,
  },
  removePreview: {
    fontWeight: "700",
  },
  draftWrap: {
    paddingHorizontal: 18,
    marginBottom: 10,
    alignItems: "flex-end",
  },
  draftLabel: {
    marginBottom: 6,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  draftBubble: {
    maxWidth: "82%",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 22,
    borderBottomRightRadius: 8,
    borderWidth: 1,
  },
  draftText: {
    fontSize: 15,
    lineHeight: 21,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  inputRowActive: {
    borderTopWidth: 1,
  },
  attachButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  attachText: {
    fontWeight: "700",
  },
  input: {
    flex: 1,
    minHeight: 52,
    maxHeight: 110,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    textAlignVertical: "top",
  },
  sendButton: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendText: {
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.85,
  },
});
