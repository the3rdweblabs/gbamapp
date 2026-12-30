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
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PRIVY_APP_ID, PRIVY_CLIENT_ID } from "@/lib/env";
import { SheetProvider } from "@/lib/sheets";
import { WalletSessionProvider } from "@/lib/wallet-session";
import { ThemeProvider, useThemeMode } from "@/lib/theme";
import { Logo } from "@/components/Logo";
import { SheetHost } from "@/components/SheetHost";
import { Muted, Screen, Title } from "@/components/ui";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function jakartaFamily(style: StyleProp<TextStyle>) {
  const flat = StyleSheet.flatten(style) ?? {};
  if (typeof flat.fontFamily === "string" && flat.fontFamily.includes("JetBrains")) return flat.fontFamily;
  const weight = String(flat.fontWeight ?? "400");
  if (weight === "700" || weight === "bold") return "PlusJakartaSans_700Bold";
  if (weight === "600" || weight === "semibold") return "PlusJakartaSans_600SemiBold";
  if (weight === "500" || weight === "medium") return "PlusJakartaSans_500Medium";
  return "PlusJakartaSans_400Regular";
}

let jakartaApplied = false;

function applyJakarta(Component: typeof Text | typeof TextInput) {
  const target = Component as (typeof Text | typeof TextInput) & {
    defaultProps?: { style?: StyleProp<TextStyle> };
    render?: (props: { style?: StyleProp<TextStyle> }, ref: unknown) => unknown;
  };
  const forward = target as typeof target & { type?: { render?: (props: { style?: StyleProp<TextStyle> }, ref: unknown) => unknown } };
  const renderer = target.render ?? forward.type?.render;
  if (renderer) {
    const original = renderer.bind(target.render ? target : forward.type);
    const patched = (props: { style?: StyleProp<TextStyle> }, ref: unknown) => original({ ...props, style: [{ fontFamily: jakartaFamily(props.style) }, props.style] }, ref);
    if (target.render) target.render = patched;
    else if (forward.type) forward.type.render = patched;
    return;
  }
  target.defaultProps = { ...target.defaultProps, style: { fontFamily: "PlusJakartaSans_400Regular" } };
}

function applyJakartaOnce() {
  if (jakartaApplied) return;
  jakartaApplied = true;
  applyJakarta(Text);
  applyJakarta(TextInput);
}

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

  applyJakartaOnce();

  if (!PRIVY_APP_ID || !PRIVY_CLIENT_ID) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 bg-canvas">
          <StatusBar style="dark" />;
          <NotConfiguredScreen />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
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
            <SheetProvider>
              <ThemedStatusBar />
              <View className="flex-1 bg-canvas">
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
                <SheetHost />
              </View>
            </SheetProvider>
          </WalletSessionProvider>
        </PrivyProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
