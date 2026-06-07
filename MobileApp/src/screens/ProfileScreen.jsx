import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import { getAppTheme } from "../lib/theme";
import { pickImageAsBase64 } from "../lib/imagePicker";
import { getDisplayName, getEmail } from "../lib/users";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";

export default function ProfileScreen({ navigation }) {
  const authUser = useAuthStore((state) => state.authUser);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const logout = useAuthStore((state) => state.logout);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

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
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
          <Text style={[styles.backText, { color: colors.text }]}>Back</Text>
        </Pressable>

        <View style={[styles.hero, { backgroundColor: colors.cardStrong }]}>
          <Avatar user={authUser} size={96} />
          <Text style={[styles.name, { color: colors.text }]}>{getDisplayName(authUser)}</Text>
          <Text style={[styles.email, { color: colors.primarySoft }]}>{getEmail(authUser)}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Profile tools</Text>
          <Text style={[styles.cardText, { color: colors.textMuted }]}>Swap your avatar from the device photo library and keep the same backend profile endpoint.</Text>

          <Pressable onPress={handleImageChange} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary }, pressed && styles.pressed]}>
            <Text style={[styles.primaryButtonText, { color: colors.onPrimary }]}>Change Profile Picture</Text>
          </Pressable>

          <Pressable onPress={logout} style={({ pressed }) => [styles.secondaryButton, { backgroundColor: colors.surfaceMuted }, pressed && styles.pressed]}>
            <Text style={[styles.secondaryButtonText, { color: colors.textInverse }]}>Log Out</Text>
          </Pressable>
        </View>

        <View style={[styles.noteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.noteTitle, { color: colors.primaryStrong }]}>Backend tip</Text>
          <Text style={[styles.noteText, { color: colors.textMuted }]}>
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
  },
  container: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  backText: {
    fontWeight: "700",
  },
  hero: {
    alignItems: "center",
    paddingVertical: 28,
    borderRadius: 28,
    marginBottom: 18,
  },
  name: {
    marginTop: 16,
    fontSize: 25,
    fontWeight: "800",
  },
  email: {
    marginTop: 6,
  },
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  cardText: {
    marginTop: 10,
    lineHeight: 21,
  },
  primaryButton: {
    marginTop: 18,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "800",
  },
  secondaryButton: {
    marginTop: 12,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "800",
  },
  noteCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  noteText: {
    marginTop: 8,
    lineHeight: 21,
  },
  pressed: {
    opacity: 0.85,
  },
});
