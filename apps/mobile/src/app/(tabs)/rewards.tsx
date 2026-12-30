import { useState } from "react";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { Copy, Gift, Share2 } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { usePalette } from "@/lib/colors";
import { useWalletSession } from "@/lib/wallet-session";

export default function RewardsScreen() {
  const { logout } = usePrivy();
  const { walletData, session } = useWalletSession();
  const handle = walletData?.wallet.publicHandle ?? session?.wallet?.publicHandle ?? walletData?.wallet.handle ?? "gbam";
  const code = handle.replace("@gbam.sol", "").slice(0, 10).toUpperCase() || "GBAM";
  const [copied, setCopied] = useState(false);
  const palette = usePalette();

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 148, gap: 16 }}>
        <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>Rewards</Text>
        <Text className="text-sm text-ash-gray">Preview points for this account. These figures are estimates until rewards go live.</Text>
        <View className="rounded-[28px] bg-surface p-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-ash-gray">Starter tier</Text>
            <Gift color={palette.iris} size={16} />
          </View>
          <Text className="mt-3 text-ink" style={{ fontSize: 44, letterSpacing: -1.4 }}>120 <Text className="text-base text-ash-gray">pts</Text></Text>
          <View className="mt-4 h-2 overflow-hidden rounded-pill bg-subtle"><View className="h-full w-[24%] rounded-pill bg-electric-iris" /></View>
          <View className="mt-2 flex-row justify-between"><Text className="text-xs text-ash-gray">380 to Market tier</Text><Text className="text-xs text-ash-gray">120 / 500</Text></View>
        </View>
        <View className="rounded-[28px] bg-surface p-6">
          <Text className="text-sm text-ash-gray">Your referral code</Text>
          <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-canvas px-4 py-3">
            <Text className="font-mono text-sm text-ink">{code}</Text>
            <Pressable onPress={() => { void Clipboard.setStringAsync(code); setCopied(true); }} className="flex-row items-center gap-1">
              <Copy color={palette.iris} size={14} />
              <Text className="text-xs font-medium text-electric-iris">{copied ? "Copied" : "Copy"}</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => void Share.share({ message: `Join me on gbam! Use code ${code}.` })} className="mt-4 min-h-12 flex-row items-center justify-center gap-2 rounded-pill bg-electric-iris">
            <Share2 color="#ffffff" size={16} />
            <Text className="text-sm font-semibold text-white">Share gbam!</Text>
          </Pressable>
        </View>
        <View className="rounded-[28px] bg-surface p-6">
          <Text className="text-center text-sm font-medium text-ink">No perks to redeem yet</Text>
          <Text className="mt-1 text-center text-sm text-ash-gray">When rewards go live, perks you can claim will show here.</Text>
        </View>
        <View className="rounded-[28px] bg-surface p-6">
          <Text className="text-sm font-medium text-ink">Earning history</Text>
          <Text className="mt-2 text-sm text-ash-gray">No reward activity yet. Preview points are not spendable.</Text>
        </View>
      </ScrollView>
    </View>
  );
}
