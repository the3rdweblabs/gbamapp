import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeftRight, Bot, Eye, EyeOff, Send, Shield } from "lucide-react-native";
import { useSheets } from "@/lib/sheets";
import { formatNgn } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { Field, Muted } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";
import { usePrivy } from "@privy-io/expo";
import { usePalette } from "@/lib/colors";

type AgentPass = { id: string; name: string; dailyLimitNgn: number; spentTodayUsdc?: number; status?: string; asset?: string };
type PaymentRequest = { id: string; fromHandle: string; amountNgn: number; note?: string; status?: string; createdAt?: string };

export default function EarnScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { client, walletData, session, refresh } = useWalletSession();
  const { openSheet } = useSheets();
  const [hideBalance, setHideBalance] = useState(false);
  const [range, setRange] = useState<"1y" | "3y" | "5y" | "10y">("1y");
  const [roundUp, setRoundUp] = useState(false);
  const years = range === "1y" ? 1 : range === "3y" ? 3 : range === "5y" ? 5 : 10;
  const bars = Array.from({ length: 8 }, (_, index) => Math.min(100, 18 + index * (years * 3)));
  const wallet = walletData?.wallet ?? session?.wallet;
  const palette = usePalette();
  const rate = walletData?.rate ?? session?.rate;
  const [swapFrom, setSwapFrom] = useState<"USDC" | "USDG">("USDC");
  const [swapNgn, setSwapNgn] = useState("10000");
  const [agentName, setAgentName] = useState("");
  const [agentLimit, setAgentLimit] = useState("25000");
  const [reqAmount, setReqAmount] = useState("8000");
  const [reqNote, setReqNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const passes = ((walletData as { agentPasses?: AgentPass[] } | null)?.agentPasses ?? (session as { agentPasses?: AgentPass[] } | null)?.agentPasses ?? []) as AgentPass[];
  const requests = ((walletData as { paymentRequests?: PaymentRequest[] } | null)?.paymentRequests ?? (session as { paymentRequests?: PaymentRequest[] } | null)?.paymentRequests ?? []) as PaymentRequest[];
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const apy = typeof wallet?.yieldApyPct === "number" ? wallet.yieldApyPct : 0;
  const totalUsd = usdc + usdg;
  const totalNgn = rate ? usdc * (rate.usdcRateNgn ?? rate.midRateNgn) + usdg * (rate.usdgRateNgn ?? rate.midRateNgn) : 0;
  const annual = totalNgn * (apy / 100);

  async function run(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
      await refresh();
    } catch (cause) {
      setError(friendlyError(cause, "Could not complete that action."));
    }
  }

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 148, gap: 16 }}>
        <View className="rounded-[28px] bg-surface p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-ash-gray">Earn balance</Text>
            <Pressable onPress={() => setHideBalance((value) => !value)} accessibilityLabel={hideBalance ? "Show earn balance" : "Hide earn balance"}>
              {hideBalance ? <EyeOff color={palette.ash} size={16} /> : <Eye color={palette.ash} size={16} />}
            </Pressable>
          </View>
          <Text className="mt-2 text-ink" style={{ fontSize: 36, letterSpacing: -1.2 }}>{hideBalance ? "₦••••••" : formatNgn(totalNgn)}</Text>
          <Text className="mt-3 self-start rounded-pill bg-deep-verdant/15 px-3 py-1 text-xs font-medium text-deep-verdant">{apy.toFixed(1)}% APY estimate</Text>
          <View className="mt-4 flex-row gap-2">
            <Pressable onPress={() => openSheet("add")} className="min-h-12 flex-1 items-center justify-center rounded-pill bg-electric-iris"><Text className="text-sm font-semibold text-white">Earn more</Text></Pressable>
            <Pressable onPress={() => router.replace("/(tabs)")} className="min-h-12 flex-1 items-center justify-center rounded-pill bg-subtle"><Text className="text-sm font-medium text-ink">Move to balance</Text></Pressable>
          </View>
          <Text className="mt-3 text-xs text-ash-gray">Yield figures are estimates until a live earn backend exists. Move to balance returns you home; funds stay spendable.</Text>
        </View>
        <View className="rounded-[28px] bg-surface p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-medium text-ink">Projected balance</Text>
            <Text className="rounded-pill bg-deep-verdant/15 px-2 py-1 text-[11px] font-medium text-deep-verdant">{apy.toFixed(1)}% APY estimate</Text>
          </View>
          <Text className="mt-1 text-xs text-ash-gray">Estimate only. Real earn backends are not live yet.</Text>
          <View className="mt-4 h-32 flex-row items-end gap-2">
            {bars.map((height, index) => <View key={index} className="flex-1 rounded-t-md bg-electric-iris" style={{ height: `${height}%`, opacity: 0.8 }} />)}
          </View>
          <View className="mt-3 flex-row gap-2">
            {(["1y", "3y", "5y", "10y"] as const).map((label) => (
              <Pressable key={label} onPress={() => setRange(label)} className={`min-h-8 items-center justify-center rounded-pill px-3 ${range === label ? "bg-electric-iris" : "bg-subtle"}`}>
                <Text className={`text-xs font-medium ${range === label ? "text-white" : "text-ash-gray"}`}>{label}</Text>
              </Pressable>
            ))}
          </View>
          {hideBalance ? <Text className="mt-2 text-xs text-ash-gray">Balance is hidden.</Text> : null}
        </View>
        <View className="rounded-[28px] bg-surface p-5">
          <Text className="text-sm font-medium text-ink">Where your money earns</Text>
          <View className="mt-3 flex-row justify-between"><Text className="text-sm text-ink">Solana stablecoin yield</Text><Text className="text-sm text-ash-gray">Preview</Text></View>
          <View className="mt-2 flex-row justify-between"><Text className="text-sm text-ink">cNGN cash pocket</Text><Text className="text-sm text-ash-gray">Spendable</Text></View>
        </View>
        <View className="rounded-[28px] bg-surface p-5">
          <View className="flex-row items-center justify-between"><Text className="text-sm font-medium text-ink">Goals</Text><Text className="text-xs font-medium text-electric-iris">New goal</Text></View>
          <Text className="mt-2 text-sm text-ash-gray">No goals yet. Goal saving is a preview.</Text>
          <Pressable onPress={() => setRoundUp((value) => !value)} className="mt-4 flex-row items-center justify-between">
            <Text className="text-sm text-ink">Round-up and save</Text>
            <View className={`h-6 w-11 rounded-pill ${roundUp ? "bg-electric-iris" : "bg-subtle"}`}><View className={`mt-0.5 h-5 w-5 rounded-full bg-white ${roundUp ? "ml-5" : "ml-0.5"}`} /></View>
          </Pressable>
        </View>
        <View>
          <Text className="text-ink" style={{ fontSize: 22, letterSpacing: -0.4 }}>Agent passes and requests</Text>
          <Text className="mt-1 text-sm text-ash-gray">These stay wired to the same wallet actions as before.</Text>
        </View>
        {error ? <Text className="text-xs text-red-600">{error}</Text> : null}

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs text-ash-gray">Idle balance yield (Preview)</Text>
              <Text className="mt-1 text-ink" style={{ fontSize: 30, lineHeight: 36, letterSpacing: -0.9 }}>{apy.toFixed(2)}% APY</Text>
            </View>
            <Shield color="#15846e" size={20} />
          </View>
          <Text className="text-sm text-ash-gray" style={{ lineHeight: 22.75 }}>
            Your combined {totalUsd.toFixed(2)} USDC + USDG earns an estimated <Text className="font-medium text-ink">{formatNgn(annual)}/year</Text> while remaining spendable anytime in ₦.
          </Text>
          <View className="gap-1 rounded-lg p-4" style={{ backgroundColor: palette.dark ? "rgba(26,26,31,0.7)" : "rgba(239,239,239,0.7)" }}>
            <View className="flex-row justify-between"><Text className="text-xs text-ash-gray">USDC</Text><Text className="font-mono text-xs text-ink">{usdc.toFixed(2)}</Text></View>
            <View className="flex-row justify-between"><Text className="text-xs text-ash-gray">USDG</Text><Text className="font-mono text-xs text-ink">{usdg.toFixed(2)}</Text></View>
          </View>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs text-ash-gray">Jupiter Liquidity · Coming soon</Text>
              <Text className="mt-1 text-xl text-ink">Swap {swapFrom} → {swapFrom === "USDC" ? "USDG" : "USDC"}</Text>
            </View>
            <Pressable onPress={() => setSwapFrom((value) => (value === "USDC" ? "USDG" : "USDC"))} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
              <ArrowLeftRight color={palette.ink} size={16} />
            </Pressable>
          </View>
          <Text className="text-xs text-ash-gray">Amount to convert (₦ value)</Text>
          <Field value={swapNgn} onChangeText={setSwapNgn} keyboardType="decimal-pad" />
          <Pressable
            onPress={() => void run(async () => {
              if (!wallet) return;
              const data = await client.walletAction({ action: "swap", handle: wallet.handle, asset: swapFrom, amountNgn: Number(swapNgn) });
              if (data.error) throw new Error(data.error);
            })}
            className="min-h-[46px] items-center justify-center rounded-pill bg-ink"
          >
            <Text className="text-sm font-medium text-canvas">Convert {swapFrom} to {swapFrom === "USDC" ? "USDG" : "USDC"}</Text>
          </Pressable>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xl text-ink">Agent Passes</Text>
              <Muted>Daily spend limits for AI agents, revocable anytime.</Muted>
            </View>
            <Bot color="#8052ff" size={20} />
          </View>
          {passes.map((pass) => (
            <View key={pass.id} className="flex-row items-center justify-between gap-2">
              <View className="flex-1">
                <Text className="text-sm font-medium text-ink">{pass.name}</Text>
                <Text className="text-xs text-ash-gray">{formatNgn(pass.dailyLimitNgn)} · {pass.status === "active" ? "Active" : "Revoked"}</Text>
              </View>
              <Pressable onPress={() => void run(async () => { await client.walletAction({ action: "agent_spend", handle: wallet?.handle, agentPassId: pass.id, amountNgn: 1500 }); })} className="rounded-pill bg-subtle px-2 py-1">
                <Text className="text-[11px] text-ink">₦1.5k</Text>
              </Pressable>
              <Pressable onPress={() => void run(async () => { await client.agentAction({ action: "revoke", id: pass.id }); })} className="rounded-pill bg-subtle px-3 py-1">
                <Text className="text-xs text-ink">{pass.status === "active" ? "Revoke" : "Restore"}</Text>
              </Pressable>
            </View>
          ))}
          <Field value={agentName} onChangeText={setAgentName} placeholder="Agent name (e.g. Bills Bot)" />
          <Field value={agentLimit} onChangeText={setAgentLimit} keyboardType="decimal-pad" />
          <Pressable
            onPress={() => void run(async () => {
              const data = await client.agentAction({ action: "create", name: agentName.trim(), asset: "USDC", dailyLimitNgn: Number(agentLimit) });
              if (data.error) throw new Error(data.error);
              setAgentName("");
            })}
            className="min-h-[42px] items-center justify-center rounded-pill bg-ink"
          >
            <Text className="text-xs font-medium text-canvas">Issue pass</Text>
          </Pressable>
        </View>

        <View className="gap-4 rounded-xl bg-surface p-6">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xl text-ink">Payment Requests</Text>
              <Muted>Request or settle payments across @gbam.sol handles.</Muted>
            </View>
            <Send color="#6b6b6b" size={20} />
          </View>
          {requests.map((item) => (
            <View key={item.id} className="flex-row items-center justify-between gap-2">
              <View className="flex-1">
                <Text className="text-sm font-medium text-ink">{item.fromHandle} · {formatNgn(item.amountNgn)}</Text>
                <Text className="text-xs text-ash-gray">{item.note}</Text>
              </View>
              {item.status === "paid" ? <Text className="text-xs text-deep-verdant">Paid</Text> : (
                <Pressable onPress={() => void run(async () => { await client.walletAction({ action: "pay_request", handle: wallet?.handle, requestId: item.id }); })} className="rounded-pill bg-ink px-3 py-2">
                  <Text className="text-xs text-canvas">Pay now</Text>
                </Pressable>
              )}
            </View>
          ))}
          <Field value={reqAmount} onChangeText={setReqAmount} keyboardType="decimal-pad" />
          <Field value={reqNote} onChangeText={setReqNote} placeholder="Note (e.g. Lunch split)" />
          <Pressable
            onPress={() => void run(async () => {
              if (!wallet) return;
              const data = await client.createRequest({ fromHandle: wallet.handle, amountNgn: Number(reqAmount), asset: "USDC", note: reqNote || "Requested via @gbam.sol" });
              if (data.error) throw new Error(data.error);
              setReqNote("");
            })}
            className="min-h-[42px] items-center justify-center rounded-pill bg-ink"
          >
            <Text className="text-xs font-medium text-canvas">Request</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
