import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import UserListItem from "../components/UserListItem";
import { getAppTheme } from "../lib/theme";
import { getDisplayName, getEmail } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useThemeStore } from "../store/useThemeStore";

export default function HomeScreen({ navigation }) {
  const authUser = useAuthStore((state) => state.authUser);
  const onlineUsers = useAuthStore((state) => state.onlineUsers);
  const logout = useAuthStore((state) => state.logout);
  const allContacts = useChatStore((state) => state.allContacts);
  const chats = useChatStore((state) => state.chats);
  const unreadCounts = useChatStore((state) => state.unreadCounts);
  const activeTab = useChatStore((state) => state.activeTab);
  const isUsersLoading = useChatStore((state) => state.isUsersLoading);
  const setActiveTab = useChatStore((state) => state.setActiveTab);
  const setSelectedUser = useChatStore((state) => state.setSelectedUser);
  const markConversationAsRead = useChatStore((state) => state.markConversationAsRead);
  const getMyContacts = useChatStore((state) => state.getMyContacts);
  const getMyChatPartners = useChatStore((state) => state.getMyChatPartners);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

  const refreshLists = async () => {
    try {
      await Promise.all([getMyContacts(), getMyChatPartners()]);
    } catch (error) {
      Alert.alert("Sync failed", error.message);
    }
  };

  useEffect(() => {
    refreshLists();
  }, []);

  const data = useMemo(() => (activeTab === "chats" ? chats : allContacts), [activeTab, chats, allContacts]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshLists();
    setIsRefreshing(false);
  };

  const openChat = (user) => {
    setSelectedUser(user);
    markConversationAsRead(user._id);
    navigation.navigate("Chat", { user });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.headerCard, { backgroundColor: colors.cardStrong }]}>
          <View style={styles.headerTop}>
            <View style={styles.userRow}>
              <Avatar user={authUser} size={58} />
              <View style={styles.userCopy}>
                <Text style={[styles.name, { color: colors.text }]}>{getDisplayName(authUser)}</Text>
                <Text style={[styles.email, { color: colors.primarySoft }]}>{getEmail(authUser)}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={() => navigation.navigate("Profile")} style={({ pressed }) => [styles.secondaryButton, { backgroundColor: colors.surfaceMuted }, pressed && styles.pressed]}>
                <Text style={[styles.secondaryButtonText, { color: colors.textInverse }]}>Profile</Text>
              </Pressable>
              <Pressable onPress={logout} style={({ pressed }) => [styles.secondaryButton, { backgroundColor: colors.surfaceMuted }, pressed && styles.pressed]}>
                <Text style={[styles.secondaryButtonText, { color: colors.textInverse }]}>Logout</Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.headerTitle, { color: colors.text }]}>Messages on the move</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Switch between recent chats and everyone in your network.</Text>
        </View>

        <View style={styles.tabs}>
          <Pressable onPress={() => setActiveTab("chats")} style={[styles.tab, { borderColor: colors.border, backgroundColor: colors.surface }, activeTab === "chats" && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
            <Text style={[styles.tabText, { color: colors.textMuted }, activeTab === "chats" && { color: colors.onPrimary }]}>Chats</Text>
          </Pressable>
          <Pressable onPress={() => setActiveTab("contacts")} style={[styles.tab, { borderColor: colors.border, backgroundColor: colors.surface }, activeTab === "contacts" && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
            <Text style={[styles.tabText, { color: colors.textMuted }, activeTab === "contacts" && { color: colors.onPrimary }]}>Contacts</Text>
          </Pressable>
        </View>

        {isUsersLoading && !data.length ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color={colors.primaryStrong} />
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item._id}
            contentContainerStyle={data.length ? styles.listContent : styles.emptyWrap}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primaryStrong} colors={[colors.primaryStrong]} />}
            renderItem={({ item }) => (
              <UserListItem
                user={item}
                isOnline={onlineUsers.includes(item._id)}
                unreadCount={unreadCounts[item._id] || 0}
                onPress={() => openChat(item)}
              />
            )}
            ListEmptyComponent={
              <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>{activeTab === "chats" ? "No chats yet" : "No contacts found"}</Text>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  {activeTab === "chats"
                    ? "Start a conversation from the contacts tab and it will show up here."
                    : "Contacts will appear here once the backend returns users."}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  headerCard: {
    padding: 18,
    borderRadius: 28,
    marginBottom: 18,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  userRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  userCopy: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
  },
  email: {
    fontSize: 13,
    marginTop: 3,
  },
  actions: {
    alignItems: "flex-end",
    gap: 10,
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  secondaryButtonText: {
    fontWeight: "700",
    fontSize: 13,
  },
  pressed: {
    opacity: 0.85,
  },
  headerTitle: {
    marginTop: 20,
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "800",
  },
  headerSubtitle: {
    marginTop: 8,
    color: "#cbd5e1",
    fontSize: 14,
    lineHeight: 21,
  },
  tabs: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  tabText: {
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 12,
  },
  loadingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyWrap: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyCard: {
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 22,
  },
});
