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
import { pickImageAsBase64 } from "../lib/imagePicker";
import { getDisplayName } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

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
    if (!user?._id) {
      return;
    }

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
  }, [markConversationAsRead, user?._id]);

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
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>

          <View style={styles.headerUser}>
            <Avatar user={user} size={46} />
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle}>{getDisplayName(user)}</Text>
              <Text style={styles.headerMeta}>{isOnline ? "Online" : "Offline"}</Text>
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
              <Text style={styles.emptyTitle}>{isMessagesLoading ? "Loading conversation..." : "No messages yet"}</Text>
              {!isMessagesLoading ? <Text style={styles.emptyText}>Say hello to start the chat.</Text> : null}
            </View>
          }
        />

        {isKeyboardVisible && draftText ? (
          <View style={styles.draftWrap}>
            <Text style={styles.draftLabel}>Draft</Text>
            <View style={styles.draftBubble}>
              <Text style={styles.draftText}>{draftText}</Text>
            </View>
          </View>
        ) : null}

        {imagePreview ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: imagePreview }} style={styles.preview} />
            <Pressable onPress={() => setImagePreview(null)}>
              <Text style={styles.removePreview}>Remove</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.inputRow, { paddingBottom: Math.max(insets.bottom, 12) }, isKeyboardVisible && styles.inputRowActive]}>
          <Pressable onPress={handlePickImage} style={({ pressed }) => [styles.attachButton, pressed && styles.pressed]}>
            <Text style={styles.attachText}>Photo</Text>
          </Pressable>

          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor="#64748b"
            multiline
            style={styles.input}
          />

          <Pressable onPress={handleSend} disabled={isSending} style={({ pressed }) => [styles.sendButton, pressed && styles.pressed, isSending && styles.sendButtonDisabled]}>
            <Text style={styles.sendText}>{isSending ? "..." : "Send"}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#020617",
  },
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  backButtonText: {
    color: "#e2e8f0",
    fontWeight: "700",
  },
  headerUser: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    color: "#f8fafc",
    fontSize: 17,
    fontWeight: "800",
  },
  headerMeta: {
    marginTop: 2,
    color: "#94a3b8",
    fontSize: 13,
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
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 8,
    color: "#94a3b8",
  },
  previewWrap: {
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preview: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: "#020617",
  },
  removePreview: {
    color: "#67e8f9",
    fontWeight: "700",
  },
  draftWrap: {
    paddingHorizontal: 18,
    marginBottom: 10,
    alignItems: "flex-end",
  },
  draftLabel: {
    marginBottom: 6,
    color: "#67e8f9",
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
    backgroundColor: "#155e75",
    borderWidth: 1,
    borderColor: "#22d3ee",
  },
  draftText: {
    color: "#ecfeff",
    fontSize: 15,
    lineHeight: 21,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 18,
    backgroundColor: "#020617",
  },
  inputRowActive: {
    borderTopWidth: 1,
    borderTopColor: "#0f172a",
  },
  attachButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  attachText: {
    color: "#e2e8f0",
    fontWeight: "700",
  },
  input: {
    flex: 1,
    minHeight: 52,
    maxHeight: 110,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    color: "#f8fafc",
    textAlignVertical: "top",
  },
  sendButton: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: "#0891b2",
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendText: {
    color: "#ecfeff",
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.85,
  },
});
