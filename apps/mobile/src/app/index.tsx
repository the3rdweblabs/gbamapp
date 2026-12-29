import { Redirect } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ActivityIndicator, View } from "react-native";
import { colors } from "@gbam/theme";
import { useWalletSession } from "@/lib/wallet-session";

export default function IndexScreen() {
  const { isReady, user } = usePrivy();
  const { session, loading } = useWalletSession();

  if (!isReady || (user && loading && !session)) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas }}>
        <ActivityIndicator color={colors.electricIris} />
      </View>
    );
  }
  if (!user) return <Redirect href="/sign-in" />;
  if (session?.needsOnboarding || session?.needsWallet) return <Redirect href="/onboarding" />;
  return <Redirect href="/(tabs)" />;
}
