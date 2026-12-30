import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { Box, ChevronRight, Copy, Globe, QrCode, RefreshCw, Wallet } from "lucide-react-native";
import { shortAddress } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { NigeriaEmblem } from "@/components/NigeriaEmblem";
import { Muted } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function RampsScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const rate = walletData?.rate ?? session?.rate;
  const [sheet, setSheet] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 16 }}>
        <Text className="text-[32px] tracking-tight text-ink">Add money & cash out</Text>
        <Muted>Pay in naira by bank transfer or bring in dollars from any wallet, and cash out at a live rate.</Muted>
        <Text className="text-xl text-ink">Add money</Text>
        <Muted>Receive USDC, USDG, or cNGN on Solana. Naira bank deposits are coming soon. Transfers are gasless, with fees sponsored through Privy.</Muted>

        <Pressable onPress={() => setSheet("Naira bank transfer")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><NigeriaEmblem /><ChevronRight color="#8e8e93" size={16} /></View>
          <View className="flex-row items-end justify-between">
            <View><Text className="text-base font-medium text-ink">Naira bank transfer</Text><Text className="mt-1 text-xs text-ash-gray">Coming soon</Text></View>
            <View className="items-end"><Text className="text-sm font-medium text-ink">₦{Math.round(rate?.midRateNgn ?? 0).toLocaleString("en-NG")}</Text><Text className="text-[11px] text-ash-gray">per $1</Text></View>
          </View>
        </Pressable>

        <Pressable onPress={() => setSheet("Deposit from another chain")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><Box color="#0a0a0a" size={20} /></View><ChevronRight color="#8e8e93" size={16} /></View>
          <View><Text className="text-base font-medium text-ink">Deposit from another chain</Text><Text className="mt-1 text-xs text-ash-gray">Coming soon · CCTP and NEAR Intents are not connected yet</Text></View>
        </Pressable>

        <Pressable onPress={() => router.push("/wallet")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><RefreshCw color="#0a0a0a" size={20} /></View><ChevronRight color="#8e8e93" size={16} /></View>
          <View><Text className="text-base font-medium text-ink">Login & signing account</Text><Text className="mt-1 text-xs text-ash-gray">Manage your Google or Apple embedded wallet session</Text></View>
        </Pressable>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><Wallet color="#0a0a0a" size={20} /></View>
            <View className="items-end">
              <Text className="text-xs font-medium text-ink">{wallet?.publicHandle ?? wallet?.handle ?? "Wallet"}</Text>
              <Text className="mt-0.5 font-mono text-xs text-ash-gray">{wallet?.address ? shortAddress(wallet.address, 5) : ""}</Text>
            </View>
          </View>
          <View><Text className="text-base font-medium text-ink">Solana wallet or exchange</Text><Text className="mt-1 text-xs text-ash-gray">Send USDC or USDG to your address</Text></View>
          <View className="flex-row gap-2">
            <Pressable onPress={() => { if (wallet?.address) void Clipboard.setStringAsync(wallet.address).then(() => setCopied(true)); }} className="min-h-10 flex-1 flex-row items-center justify-center gap-1 rounded-pill bg-subtle">
              <Copy color="#6b6b6b" size={14} /><Text className="text-xs font-medium text-ink">{copied ? "Copied" : "Copy address"}</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/receive")} className="min-h-10 flex-1 flex-row items-center justify-center gap-1 rounded-pill bg-ink">
              <QrCode color="#f6f6f6" size={14} /><Text className="text-xs font-medium text-canvas">Show QR</Text>
            </Pressable>
          </View>
        </View>

        <Text className="mt-2 text-xl text-ink">Cash out</Text>
        <Muted>Bank cash-out, NQR payments, and cross-chain sends are coming soon.</Muted>
        <Pressable onPress={() => setSheet("Nigerian bank account")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><NigeriaEmblem /><ChevronRight color="#8e8e93" size={16} /></View>
          <View className="flex-row items-end justify-between">
            <View><Text className="text-base font-medium text-ink">Nigerian bank account</Text><Text className="mt-1 text-xs text-ash-gray">NIP payout partner unavailable</Text></View>
            <View className="items-end"><Text className="text-sm font-medium text-ink">₦{Math.round(rate?.effectiveRateNgn ?? 0).toLocaleString("en-NG")}</Text><Text className="text-[11px] text-ash-gray">per $1</Text></View>
          </View>
        </Pressable>
        <Pressable onPress={() => setSheet("Scan or pay NQR")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><QrCode color="#0a0a0a" size={20} /></View><ChevronRight color="#8e8e93" size={16} /></View>
          <View><Text className="text-base font-medium text-ink">Scan or pay NQR</Text><Text className="mt-1 text-xs text-ash-gray">Coming soon · NQR merchant payments are not connected yet</Text></View>
        </Pressable>
        <Pressable onPress={() => setSheet("Another country / chain")} className="gap-5 rounded-xl bg-surface p-6">
          <View className="flex-row justify-between"><View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><Globe color="#0a0a0a" size={20} /></View><ChevronRight color="#8e8e93" size={16} /></View>
          <View><Text className="text-base font-medium text-ink">Another country / chain</Text><Text className="mt-1 text-xs text-ash-gray">Coming soon · CCTP and NEAR Intents are not connected yet</Text></View>
        </Pressable>
      </ScrollView>

      {sheet ? (
        <Pressable className="absolute inset-0 justify-end bg-black/40 px-3 pb-4" onPress={() => setSheet(null)}>
          <View className="rounded-xl border border-border bg-surface p-5">
            <Text className="text-xs font-medium text-saffron-text">Coming soon</Text>
            <Text className="mt-1 text-xl text-ink">{sheet}</Text>
            <Text className="mt-3 text-sm leading-6 text-ash-gray">This option is not connected yet. No payment will be taken.</Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
