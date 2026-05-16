import { Image, StyleSheet, Text, View } from "react-native";

export default function MessageBubble({ message, isMine }) {
  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        {message?.image ? <Image source={{ uri: message.image }} style={styles.image} /> : null}
        {message?.text ? <Text style={styles.text}>{message.text}</Text> : null}
        <Text style={styles.time}>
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
  },
  bubbleMine: {
    backgroundColor: "#0891b2",
    borderBottomRightRadius: 8,
  },
  bubbleTheirs: {
    backgroundColor: "#1e293b",
    borderBottomLeftRadius: 8,
  },
  image: {
    width: 220,
    height: 220,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: "#0f172a",
  },
  text: {
    color: "#f8fafc",
    fontSize: 15,
    lineHeight: 21,
  },
  time: {
    marginTop: 8,
    color: "#cbd5e1",
    fontSize: 11,
    opacity: 0.8,
  },
});
