import { Redirect } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useWalletSession } from "@/lib/wallet-session";

export default function IndexScreen() {
  const { isReady, user } = usePrivy();
  const { session, loading, error, refresh } = useWalletSession();

  if (!isReady || (user && loading && !session)) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color="#8052ff" />
      </View>
    );
  }
  if (!user) return <Redirect href="/sign-in" />;
  if (error && !session) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-canvas px-6">
        <Text className="text-center text-sm text-ash-gray">{error}</Text>
        <Pressable onPress={() => void refresh()} className="rounded-pill bg-ink px-5 py-3">
          <Text className="text-sm font-semibold text-white">Retry</Text>
        </Pressable>
      </View>
    );
  }
  if (session?.needsOnboarding || session?.needsWallet) return <Redirect href="/onboarding" />;
  if (!session?.wallet) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color="#8052ff" />
      </View>
    );
  }
  return <Redirect href="/(tabs)" />;
}
