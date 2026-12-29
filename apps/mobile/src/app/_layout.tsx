import { PrivyProvider } from "@privy-io/expo";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { PRIVY_APP_ID, PRIVY_CLIENT_ID } from "@/lib/env";
import { WalletSessionProvider } from "@/lib/wallet-session";
import { colors } from "@gbam/theme";
import { Logo } from "@/components/Logo";

export default function RootLayout() {
  if (!PRIVY_APP_ID || !PRIVY_CLIENT_ID) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.canvas, gap: 16 }}>
        <Logo width={140} />
        <Text style={{ color: colors.ink, textAlign: "center" }}>
          Set EXPO_PUBLIC_PRIVY_APP_ID to the same Privy app ID as the web app, and EXPO_PUBLIC_PRIVY_CLIENT_ID to the Privy mobile app client ID.
        </Text>
      </View>
    );
  }

  return (
    <PrivyProvider appId={PRIVY_APP_ID} clientId={PRIVY_CLIENT_ID}>
      <WalletSessionProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </WalletSessionProvider>
    </PrivyProvider>
  );
}
