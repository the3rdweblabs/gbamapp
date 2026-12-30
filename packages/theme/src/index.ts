export const colors = {
  canvas: "#f6f6f6",
  surface: "#ffffff",
  subtle: "#efefef",
  ink: "#0a0a0a",
  ashGray: "#6b6b6b",
  silverMist: "#8e8e93",
  border: "#e6e6e8",
  electricIris: "#8052ff",
  electricIrisHover: "#6c3ef0",
  saffronSpark: "#ffb829",
  deepVerdant: "#15846e",
  saffronText: "#8f5c00",
  white: "#ffffff",
  black: "#000000",
} as const;

export const darkColors = {
  canvas: "#000000",
  surface: "#111114",
  subtle: "#1a1a1f",
  ink: "#ffffff",
  ashGray: "#9a9a9a",
  silverMist: "#bdbdbd",
  border: "#232329",
  electricIris: "#8052ff",
  electricIrisHover: "#6c3ef0",
  saffronSpark: "#ffb829",
  deepVerdant: "#15846e",
  saffronText: "#ffb829",
  white: "#ffffff",
  black: "#000000",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radii = {
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  sans: "Plus Jakarta Sans",
  mono: "JetBrains Mono",
  title: 32,
  heading: 24,
  body: 16,
  caption: 12,
} as const;

export const brand = {
  name: "gbam!",
  canvas: colors.canvas,
  mark: colors.ink,
} as const;
