import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { AppHeader } from "@/components/AppHeader";
import { useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";

export default function DepositScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { openSheet } = useSheets();
  const { walletData, session, solanaAddress } = useWalletSession();
  const address = walletData?.wallet.address ?? session?.wallet?.address ?? solanaAddress ?? "";
  const [network, setNetwork] = useState("Solana");
  const [copied, setCopied] = useState(false);

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 16 }}>
        <Pressable onPress={() => router.replace("/(tabs)")}><Text className="text-sm text-ash-gray">Back</Text></Pressable>
        <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>Deposit</Text>
        <View className="flex-row gap-2">
          {["Solana", "Base", "Ethereum"].map((item) => (
            <Pressable key={item} onPress={() => setNetwork(item)} className={`min-h-9 items-center justify-center rounded-pill px-4 ${network === item ? "bg-electric-iris" : "bg-surface"}`}>
              <Text className={`text-xs font-medium ${network === item ? "text-white" : "text-ash-gray"}`}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text className="text-sm text-ash-gray">Accepted tokens: USDC, USDG, and cNGN. {network === "Solana" ? "Solana deposits credit this wallet." : `${network} deposits are a preview and are not credited yet.`}</Text>
        <View className="rounded-[28px] bg-surface p-5">
          <Text className="text-sm text-ash-gray">Your Solana address</Text>
          <Text className="mt-2 font-mono text-sm text-ink">{address}</Text>
          <View className="mt-4 flex-row gap-2">
            <Pressable onPress={() => { void Clipboard.setStringAsync(address); setCopied(true); }} className="min-h-11 flex-1 items-center justify-center rounded-pill bg-electric-iris">
              <Text className="text-sm font-medium text-white">{copied ? "Copied" : "Copy"}</Text>
            </Pressable>
            <Pressable onPress={() => openSheet("receive")} className="min-h-11 flex-1 items-center justify-center rounded-pill bg-subtle">
              <Text className="text-sm font-medium text-ink">Show QR</Text>
            </Pressable>
          </View>
        </View>
        <View className="rounded-[24px] bg-saffron-spark/20 p-4">
          <Text className="text-sm leading-6 text-ink">Send only USDC, USDG, or cNGN on the network you selected. Tokens sent on another network cannot be recovered from this preview.</Text>
        </View>
        <Text className="text-sm text-ash-gray">Minimum: any amount the network will accept. Very small transfers can be hard to notice.</Text>
        <Text className="text-sm text-ash-gray">Usually under a minute on Solana after the transfer confirms.</Text>
        <Text className="text-sm text-ash-gray">Gbam does not charge a deposit fee. Network costs are paid by the sender. Transfers out stay gasless through Privy.</Text>
        <View className="rounded-[28px] bg-surface p-5">
          <Text className="text-sm font-medium text-ink">Your deposits</Text>
          <Text className="mt-2 text-sm text-ash-gray">Nothing yet. Incoming Solana transfers show up in Activity after they confirm.</Text>
        </View>
      </ScrollView>
    </View>
  );
}
