import { DarkTheme, DefaultTheme } from "@react-navigation/native";

const darkColors = {
  background: "#020617",
  surface: "#0f172a",
  surfaceAlt: "#082f49",
  surfaceMuted: "#155e75",
  border: "#1e293b",
  borderStrong: "#0f172a",
  text: "#f8fafc",
  textMuted: "#94a3b8",
  textSoft: "#cbd5e1",
  textInverse: "#ecfeff",
  primary: "#0891b2",
  primaryStrong: "#22d3ee",
  primarySoft: "#67e8f9",
  onPrimary: "#ecfeff",
  inputBackground: "#020617",
  card: "#0f172a",
  cardStrong: "#082f49",
  draft: "#155e75",
  draftBorder: "#22d3ee",
  online: "#22c55e",
  offline: "#475569",
};

const lightColors = {
  background: "#f6f8fc",
  surface: "#ffffff",
  surfaceAlt: "#e0f2fe",
  surfaceMuted: "#bae6fd",
  border: "#cbd5e1",
  borderStrong: "#e2e8f0",
  text: "#0f172a",
  textMuted: "#475569",
  textSoft: "#64748b",
  textInverse: "#ffffff",
  primary: "#0284c7",
  primaryStrong: "#0ea5e9",
  primarySoft: "#bae6fd",
  onPrimary: "#ffffff",
  inputBackground: "#ffffff",
  card: "#ffffff",
  cardStrong: "#dbeafe",
  draft: "#0284c7",
  draftBorder: "#0ea5e9",
  online: "#16a34a",
  offline: "#94a3b8",
};

export const appThemes = {
  dark: {
    colors: darkColors,
    navigationTheme: {
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        background: darkColors.background,
        card: darkColors.background,
        border: darkColors.borderStrong,
        primary: darkColors.primaryStrong,
        text: darkColors.text,
      },
    },
    statusBarStyle: "light",
  },
  light: {
    colors: lightColors,
    navigationTheme: {
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: lightColors.background,
        card: lightColors.surface,
        border: lightColors.border,
        primary: lightColors.primaryStrong,
        text: lightColors.text,
      },
    },
    statusBarStyle: "dark",
  },
};

export const getAppTheme = (mode) => appThemes[mode] || appThemes.dark;
