if (process.env.EXPO_PUBLIC_SCREENSHOT_PREVIEW !== "1") {
  require("@privy-io/expo/polyfills");
}
require("expo-router/entry");
