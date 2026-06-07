import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAppTheme } from "../lib/theme";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";

export default function LoginScreen({ navigation }) {
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;
  const [formData, setFormData] = useState({ Email: "", Password: "" });

  const handleLogin = async () => {
    try {
      await login({ ...formData, Email: formData.Email.trim().toLowerCase() });
    } catch (error) {
      Alert.alert("Login failed", error.message);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.hero}>
          <Text style={[styles.eyebrow, { color: colors.primaryStrong }]}>Live Chat</Text>
          <Text style={[styles.title, { color: colors.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Sign in to pick up your conversations where you left them.</Text>
        </View>

        <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            value={formData.Email}
            onChangeText={(Email) => setFormData((current) => ({ ...current, Email }))}
            placeholder="Email"
            placeholderTextColor={colors.textSoft}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.text }]}
          />
          <TextInput
            value={formData.Password}
            onChangeText={(Password) => setFormData((current) => ({ ...current, Password }))}
            placeholder="Password"
            placeholderTextColor={colors.textSoft}
            secureTextEntry
            style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.text }]}
          />

          <Pressable style={({ pressed }) => [styles.button, { backgroundColor: colors.primary }, pressed && styles.buttonPressed]} disabled={isLoading} onPress={handleLogin}>
            <Text style={[styles.buttonText, { color: colors.onPrimary }]}>{isLoading ? "Signing in..." : "Sign In"}</Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate("Signup")}>
            <Text style={[styles.link, { color: colors.primarySoft }]}>Need an account? Create one</Text>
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
    paddingHorizontal: 24,
    paddingBottom: 32,
    justifyContent: "center",
  },
  hero: {
    marginBottom: 28,
  },
  eyebrow: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 10,
    color: "#94a3b8",
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  button: {
    marginTop: 8,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  link: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
});
