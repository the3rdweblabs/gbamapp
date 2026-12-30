import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Gbam",
  slug: "gbamapp",
  scheme: "gbam",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  android: {
    package: "apps.the3rdweblabs.gbamapp",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff",
    },
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        resizeMode: "contain",
        backgroundColor: "#f4f0fb",
      },
    ],
    "expo-secure-store",
    "expo-web-browser",
    "expo-apple-authentication",
    [
      "expo-camera",
      {
        cameraPermission: "Allow Gbam to scan Solana Pay QR codes.",
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    privyAppId: process.env.EXPO_PUBLIC_PRIVY_APP_ID ?? "",
    privyClientId: process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID ?? "",
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "https://api.example.invalid",
  },
};

export default config;
