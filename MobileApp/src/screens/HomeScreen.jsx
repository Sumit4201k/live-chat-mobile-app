import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import UserListItem from "../components/UserListItem";
import { getDisplayName, getEmail } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.userRow}>
              <Avatar user={authUser} size={58} />
              <View style={styles.userCopy}>
                <Text style={styles.name}>{getDisplayName(authUser)}</Text>
                <Text style={styles.email}>{getEmail(authUser)}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={() => navigation.navigate("Profile")} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                <Text style={styles.secondaryButtonText}>Profile</Text>
              </Pressable>
              <Pressable onPress={logout} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                <Text style={styles.secondaryButtonText}>Logout</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.headerTitle}>Messages on the move</Text>
          <Text style={styles.headerSubtitle}>Switch between recent chats and everyone in your network.</Text>
        </View>

        <View style={styles.tabs}>
          <Pressable onPress={() => setActiveTab("chats")} style={[styles.tab, activeTab === "chats" && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab === "chats" && styles.tabTextActive]}>Chats</Text>
          </Pressable>
          <Pressable onPress={() => setActiveTab("contacts")} style={[styles.tab, activeTab === "contacts" && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab === "contacts" && styles.tabTextActive]}>Contacts</Text>
          </Pressable>
        </View>

        {isUsersLoading && !data.length ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color="#22d3ee" />
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item._id}
            contentContainerStyle={data.length ? styles.listContent : styles.emptyWrap}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#22d3ee" />}
            renderItem={({ item }) => (
              <UserListItem
                user={item}
                isOnline={onlineUsers.includes(item._id)}
                unreadCount={unreadCounts[item._id] || 0}
                onPress={() => openChat(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>{activeTab === "chats" ? "No chats yet" : "No contacts found"}</Text>
                <Text style={styles.emptyText}>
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
    backgroundColor: "#020617",
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 18,
    backgroundColor: "#020617",
  },
  headerCard: {
    padding: 18,
    borderRadius: 28,
    backgroundColor: "#082f49",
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
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "800",
  },
  email: {
    color: "#bae6fd",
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
    backgroundColor: "rgba(15, 23, 42, 0.55)",
  },
  secondaryButtonText: {
    color: "#ecfeff",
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
    borderColor: "#1e293b",
    backgroundColor: "#0f172a",
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#0891b2",
    borderColor: "#0891b2",
  },
  tabText: {
    color: "#94a3b8",
    fontWeight: "700",
  },
  tabTextActive: {
    color: "#ecfeff",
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
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  emptyTitle: {
    color: "#f8fafc",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 10,
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 14,
    lineHeight: 22,
  },
});
