export const lightColors = {
  canvas: "#f4f0fb",
  surface: "#ffffff",
  subtle: "#ebe4f7",
  ink: "#1a1228",
  ashGray: "#5c5470",
  silverMist: "#7a728c",
  border: "#e0d6f0",
  electricIris: "#8052ff",
  electricIrisHover: "#6c3ef0",
  saffronSpark: "#ffb829",
  deepVerdant: "#15846e",
  saffronText: "#8f5c00",
  white: "#ffffff",
  black: "#000000",
  danger: "#b42318",
  onAccent: "#ffffff",
} as const;

export const darkColors = {
  canvas: "#14101c",
  surface: "#1e1829",
  subtle: "#2a2238",
  ink: "#f6f2ff",
  ashGray: "#b3a9c4",
  silverMist: "#8f86a3",
  border: "#342b45",
  electricIris: "#9b78ff",
  electricIrisHover: "#b197ff",
  saffronSpark: "#ffb829",
  deepVerdant: "#3dbea0",
  saffronText: "#ffb829",
  white: "#ffffff",
  black: "#000000",
  danger: "#ff8a80",
  onAccent: "#ffffff",
} as const;

export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const shadows = {
  card: "0 10px 28px rgba(26, 18, 40, 0.08)",
  float: "0 14px 36px rgba(26, 18, 40, 0.14)",
  cardDark: "0 10px 28px rgba(0, 0, 0, 0.35)",
  floatDark: "0 16px 40px rgba(0, 0, 0, 0.45)",
} as const;

export const typography = {
  sans: "Plus Jakarta Sans",
  mono: "JetBrains Mono",
  display: 44,
  title: 30,
  heading: 22,
  body: 16,
  label: 13,
  caption: 12,
} as const;

export const brand = {
  name: "gbam!",
  canvas: colors.canvas,
  mark: colors.ink,
} as const;

export type ThemePreference = "system" | "light" | "dark";
