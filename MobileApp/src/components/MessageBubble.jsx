import { Image, StyleSheet, Text, View } from "react-native";
import { getAppTheme } from "../lib/theme";
import { useThemeStore } from "../store/useThemeStore";

export default function MessageBubble({ message, isMine }) {
  const theme = useThemeStore((state) => state.theme);
  const colors = getAppTheme(theme).colors;

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isMine ? colors.primary : colors.surface,
            borderColor: isMine ? colors.primary : colors.border,
          },
          isMine ? styles.bubbleMine : styles.bubbleTheirs,
        ]}
      >
        {message?.image ? <Image source={{ uri: message.image }} style={styles.image} /> : null}
        {message?.text ? <Text style={[styles.text, { color: isMine ? colors.onPrimary : colors.text }]}>{message.text}</Text> : null}
        <Text style={[styles.time, { color: isMine ? colors.onPrimary : colors.textMuted }]}>
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginVertical: 6,
    flexDirection: "row",
  },
  rowMine: {
    justifyContent: "flex-end",
  },
  rowTheirs: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
  bubbleMine: {
    borderBottomRightRadius: 8,
  },
  bubbleTheirs: {
    borderBottomLeftRadius: 8,
  },
  image: {
    width: 220,
    height: 220,
    borderRadius: 16,
    marginBottom: 10,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
  },
  time: {
    marginTop: 8,
    fontSize: 11,
    opacity: 0.8,
  },
});
