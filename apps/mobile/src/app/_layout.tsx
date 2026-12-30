import "../../global.css";
import { useEffect } from "react";
import { PrivyProvider } from "@privy-io/expo";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { Text, TextInput, View } from "react-native";
import { PRIVY_APP_ID, PRIVY_CLIENT_ID } from "@/lib/env";
import { WalletSessionProvider } from "@/lib/wallet-session";
import { ThemeProvider, useThemeMode } from "@/lib/theme";
import { Logo } from "@/components/Logo";
import { Muted, Screen, Title } from "@/components/ui";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function NotConfiguredScreen() {
  return (
    <Screen>
      <Logo width={108} />
      <View className="mt-8 gap-2">
        <Title>Sign in to your wallet</Title>
        <Muted>This Gbam build is not configured yet.</Muted>
        <Muted>Set the Privy app ID and mobile client ID, then rebuild the app.</Muted>
      </View>
    </Screen>
  );
}

function ThemedStatusBar() {
  const { dark } = useThemeMode();
  return <StatusBar style={dark ? "light" : "dark"} />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    JetBrainsMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) void SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  const textDefaults = Text as typeof Text & { defaultProps?: { style?: object } };
  textDefaults.defaultProps = { ...textDefaults.defaultProps, style: { fontFamily: "PlusJakartaSans_400Regular" } };
  const inputDefaults = TextInput as typeof TextInput & { defaultProps?: { style?: object } };
  inputDefaults.defaultProps = { ...inputDefaults.defaultProps, style: { fontFamily: "PlusJakartaSans_400Regular" } };

  if (!PRIVY_APP_ID || !PRIVY_CLIENT_ID) {
    return (
      <View className="flex-1 bg-canvas">
        <StatusBar style="dark" />
        <NotConfiguredScreen />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <PrivyProvider
        appId={PRIVY_APP_ID}
        clientId={PRIVY_CLIENT_ID}
        config={{
          embedded: {
            solana: { createOnLogin: "users-without-wallets" },
          },
        }}
      >
        <WalletSessionProvider>
          <ThemedStatusBar />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
        </WalletSessionProvider>
      </PrivyProvider>
    </ThemeProvider>
  );
}
