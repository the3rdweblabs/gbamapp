import { ScrollView, Text, View } from "react-native";
import { ArrowLeftRight, Bot, Send, Shield } from "lucide-react-native";
import { formatNgn } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { Field, Muted } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";
import { usePrivy } from "@privy-io/expo";

export default function EarnScreen() {
  const { logout } = usePrivy();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const rate = walletData?.rate ?? session?.rate;
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const apy = typeof wallet?.yieldApyPct === "number" ? wallet.yieldApyPct : 0;
  const totalUsd = usdc + usdg;
  const totalNgn = rate ? usdc * (rate.usdcRateNgn ?? rate.midRateNgn) + usdg * (rate.usdgRateNgn ?? rate.midRateNgn) : 0;
  const annual = totalNgn * (apy / 100);

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 16 }}>
        <Text className="text-[32px] tracking-tight text-ink">Earn, Agent Passes & Requests</Text>
        <Muted>Rebalance between USDC and USDG, monitor idle yield, and manage on-chain Agent Pass spend limits.</Muted>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs text-ash-gray">Idle balance yield (Preview)</Text>
              <Text className="mt-1 text-3xl text-ink">{apy.toFixed(2)}% APY</Text>
            </View>
            <Shield color="#15846e" size={20} />
          </View>
          <Text className="text-sm leading-6 text-ash-gray">
            Your combined {totalUsd.toFixed(2)} USDC + USDG earns an estimated {formatNgn(annual)}/year while remaining spendable anytime in ₦.
          </Text>
          <View className="gap-1 rounded-lg bg-subtle p-4">
            <View className="flex-row justify-between"><Text className="text-xs text-ash-gray">USDC</Text><Text className="font-mono text-xs text-ink">{usdc.toFixed(2)}</Text></View>
            <View className="flex-row justify-between"><Text className="text-xs text-ash-gray">USDG</Text><Text className="font-mono text-xs text-ink">{usdg.toFixed(2)}</Text></View>
          </View>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs text-ash-gray">Jupiter Liquidity · Coming soon</Text>
              <Text className="mt-1 text-xl text-ink">Swap USDC → USDG</Text>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
              <ArrowLeftRight color="#0a0a0a" size={16} />
            </View>
          </View>
          <Text className="text-xs text-ash-gray">Amount to convert (₦ value)</Text>
          <Field value="10000" editable={false} />
          <View className="min-h-[46px] items-center justify-center rounded-pill bg-ink">
            <Text className="text-sm font-medium text-canvas">Convert USDC to USDG</Text>
          </View>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xl text-ink">Agent Passes</Text>
              <Muted>Daily spend limits for AI agents, revocable anytime.</Muted>
            </View>
            <Bot color="#8052ff" size={20} />
          </View>
          <Field placeholder="Agent name (e.g. Bills Bot)" />
          <View className="min-h-[42px] items-center justify-center rounded-pill bg-ink px-4">
            <Text className="text-xs font-medium text-canvas">Issue pass</Text>
          </View>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xl text-ink">Payment Requests</Text>
              <Muted>Request or settle payments across @gbam.sol handles.</Muted>
            </View>
            <Send color="#6b6b6b" size={20} />
          </View>
          <Field placeholder="Note (e.g. Lunch split)" />
          <View className="min-h-[42px] items-center justify-center rounded-pill bg-ink px-4">
            <Text className="text-xs font-medium text-canvas">Request</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
