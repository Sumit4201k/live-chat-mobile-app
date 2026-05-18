import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../store/useAuthStore";

export default function LoginScreen({ navigation }) {
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [formData, setFormData] = useState({ Email: "", Password: "" });

  const handleLogin = async () => {
    try {
      await login(formData);
    } catch (error) {
      Alert.alert("Login failed", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Live Chat</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to pick up your conversations where you left them.</Text>
        </View>

        <View style={styles.panel}>
          <TextInput
            value={formData.Email}
            onChangeText={(Email) => setFormData((current) => ({ ...current, Email }))}
            placeholder="Email"
            placeholderTextColor="#64748b"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TextInput
            value={formData.Password}
            onChangeText={(Password) => setFormData((current) => ({ ...current, Password }))}
            placeholder="Password"
            placeholderTextColor="#64748b"
            secureTextEntry
            style={styles.input}
          />

          <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} disabled={isLoading} onPress={handleLogin}>
            <Text style={styles.buttonText}>{isLoading ? "Signing in..." : "Sign In"}</Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.link}>Need an account? Create one</Text>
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
    paddingHorizontal: 24,
    paddingBottom: 32,
    justifyContent: "center",
    backgroundColor: "#020617",
  },
  hero: {
    marginBottom: 28,
  },
  eyebrow: {
    color: "#22d3ee",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  title: {
    color: "#f8fafc",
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
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    gap: 14,
  },
  input: {
    borderRadius: 16,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1e293b",
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#f8fafc",
    fontSize: 15,
  },
  button: {
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: "#0891b2",
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: "#ecfeff",
    fontSize: 16,
    fontWeight: "700",
  },
  link: {
    marginTop: 6,
    textAlign: "center",
    color: "#67e8f9",
    fontSize: 14,
    fontWeight: "600",
  },
});
