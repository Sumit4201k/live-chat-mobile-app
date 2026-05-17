import { Platform } from "react-native";

const fallbackHost = Platform.OS === "android" ? "10.0.2.2" : "localhost";
const fallbackOrigin = `http://${fallbackHost}:3000`;

export const API_ORIGIN = process.env.EXPO_PUBLIC_API_URL || fallbackOrigin;
export const SOCKET_ORIGIN = process.env.EXPO_PUBLIC_SOCKET_URL || API_ORIGIN;
