import { Image, StyleSheet, Text, View } from "react-native";
import { getInitials } from "../lib/users";

export default function Avatar({ user, size = 52 }) {
  if (user?.profilePic) {
    return <Image source={{ uri: user.profilePic }} style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]} />;
  }

  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.initials}>{getInitials(user)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: "#0f172a",
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#155e75",
  },
  initials: {
    color: "#ecfeff",
    fontSize: 18,
    fontWeight: "700",
  },
});
