import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import { pickImageAsBase64 } from "../lib/imagePicker";
import { getDisplayName, getEmail } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";

export default function ProfileScreen({ navigation }) {
  const authUser = useAuthStore((state) => state.authUser);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const logout = useAuthStore((state) => state.logout);

  const handleImageChange = async () => {
    try {
      const image = await pickImageAsBase64();
      if (!image) {
        return;
      }

      await updateProfile(image);
      Alert.alert("Profile updated", "Your photo has been refreshed.");
    } catch (error) {
      Alert.alert("Profile update failed", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.hero}>
          <Avatar user={authUser} size={96} />
          <Text style={styles.name}>{getDisplayName(authUser)}</Text>
          <Text style={styles.email}>{getEmail(authUser)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profile tools</Text>
          <Text style={styles.cardText}>Swap your avatar from the device photo library and keep the same backend profile endpoint.</Text>

          <Pressable onPress={handleImageChange} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>Change Profile Picture</Text>
          </Pressable>

          <Pressable onPress={logout} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Text style={styles.secondaryButtonText}>Log Out</Text>
          </Pressable>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Backend tip</Text>
          <Text style={styles.noteText}>
            If the app cannot reach your server from a device, update EXPO_PUBLIC_API_URL and EXPO_PUBLIC_SOCKET_URL in the mobile app env file to your machine's LAN IP.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#020617",
  },
  container: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    backgroundColor: "#020617",
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  backText: {
    color: "#e2e8f0",
    fontWeight: "700",
  },
  hero: {
    alignItems: "center",
    paddingVertical: 28,
    borderRadius: 28,
    backgroundColor: "#082f49",
    marginBottom: 18,
  },
  name: {
    marginTop: 16,
    color: "#f8fafc",
    fontSize: 25,
    fontWeight: "800",
  },
  email: {
    marginTop: 6,
    color: "#bae6fd",
  },
  card: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  cardTitle: {
    color: "#f8fafc",
    fontSize: 20,
    fontWeight: "800",
  },
  cardText: {
    marginTop: 10,
    color: "#94a3b8",
    lineHeight: 21,
  },
  primaryButton: {
    marginTop: 18,
    borderRadius: 16,
    backgroundColor: "#0891b2",
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#ecfeff",
    fontSize: 15,
    fontWeight: "800",
  },
  secondaryButton: {
    marginTop: 12,
    borderRadius: 16,
    backgroundColor: "#1e293b",
    paddingVertical: 15,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#f8fafc",
    fontSize: 15,
    fontWeight: "800",
  },
  noteCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 22,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  noteTitle: {
    color: "#67e8f9",
    fontSize: 16,
    fontWeight: "800",
  },
  noteText: {
    marginTop: 8,
    color: "#94a3b8",
    lineHeight: 21,
  },
  pressed: {
    opacity: 0.85,
  },
});
