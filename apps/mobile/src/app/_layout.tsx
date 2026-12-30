import { PrivyProvider } from "@privy-io/expo";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { PRIVY_APP_ID, PRIVY_CLIENT_ID } from "@/lib/env";
import { WalletSessionProvider } from "@/lib/wallet-session";
import { colors, spacing } from "@gbam/theme";
import { Logo } from "@/components/Logo";
import { Muted, Screen, Title } from "@/components/ui";

function NotConfiguredScreen() {
  return (
    <Screen>
      <Logo width={132} />
      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <Title>Sign in to your wallet</Title>
        <Muted>This Gbam build is not configured yet.</Muted>
        <Muted>
          Set EXPO_PUBLIC_PRIVY_APP_ID and EXPO_PUBLIC_PRIVY_CLIENT_ID, then rebuild the app. Sign-in stays unavailable until those values are present.
        </Muted>
      </View>
    </Screen>
  );
}

export default function RootLayout() {
  if (!PRIVY_APP_ID || !PRIVY_CLIENT_ID) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        <StatusBar style="dark" />
        <NotConfiguredScreen />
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
