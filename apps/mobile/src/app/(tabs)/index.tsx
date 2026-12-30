import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { Eye, EyeOff, MessageCircle, Plus, Send } from "lucide-react-native";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

function TokenMark({ asset }: { asset: "USDC" | "USDG" | "cNGN" }) {
  const bg = asset === "cNGN" ? "#15846e" : asset === "USDG" ? "#ffb829" : "#8052ff";
  return (
    <View className="h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: bg }}>
      <Text className="text-[10px] font-semibold text-white">{asset === "cNGN" ? "₦" : asset.slice(0, 1)}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { openSheet } = useSheets();
  const { logout } = usePrivy();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const orders = walletData?.orders ?? session?.orders ?? [];
  const [hide, setHide] = useState(false);
  const [coin, setCoin] = useState<"ALL" | "USDC" | "USDG" | "cNGN">("ALL");
  const palette = usePalette();
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const cngn = wallet?.balances.cNGN ?? 0;
  const rate = walletData?.rate ?? session?.rate;
  const nairaAll = walletData?.nairaBalance ?? session?.nairaBalance ?? 0;
  const naira = coin === "USDC" && rate ? usdc * (rate.usdcRateNgn ?? rate.midRateNgn) : coin === "USDG" && rate ? usdg * (rate.usdgRateNgn ?? rate.midRateNgn) : coin === "cNGN" ? cngn : nairaAll;
  const network = walletData?.network ?? session?.network ?? "devnet";
  const status = walletData?.balanceStatus ?? session?.balanceStatus ?? "unavailable";
  const recent = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 148, gap: 16 }}>
        <View className="rounded-[28px] bg-surface p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-ash-gray">Naira balance</Text>
            <View className="flex-row items-center gap-2">
              <Text className={`rounded-pill px-2 py-0.5 text-[10px] uppercase ${status === "live" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{network} · {status === "live" ? "live" : "sync"}</Text>
              <Pressable onPress={() => setHide((value) => !value)}>{hide ? <EyeOff color={palette.ash} size={16} /> : <Eye color={palette.ash} size={16} />}</Pressable>
            </View>
          </View>
          <Text className="mt-3 text-ink" style={{ fontSize: 44, lineHeight: 48, letterSpacing: -1.6 }}>{hide ? "₦••••••" : formatNgn(naira ?? 0)}</Text>
          <View className="mt-4 flex-row gap-2">
            {([["USDC", usdc], ["USDG", usdg], ["cNGN", cngn]] as const).map(([asset, amount]) => (
              <Pressable key={asset} onPress={() => setCoin(coin === asset ? "ALL" : asset)} className={`flex-1 rounded-2xl px-2 py-3 ${coin === asset ? "bg-electric-iris/10" : "bg-canvas"}`}>
                <TokenMark asset={asset} />
                <Text className="mt-2 text-[11px] text-ash-gray">{asset}</Text>
                <Text className="text-sm font-medium text-ink">{hide ? "••••" : amount.toFixed(2)}</Text>
              </Pressable>
            ))}
          </View>
          <View className="mt-4 flex-row gap-2">
            <Pressable onPress={() => openSheet("add")} className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-pill bg-electric-iris">
              <Plus color="#ffffff" size={16} />
              <Text className="text-sm font-semibold text-white">Add money</Text>
            </Pressable>
            <Pressable onPress={() => openSheet("send")} className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-pill bg-ink">
              <Send color={palette.canvas} size={16} />
              <Text className="text-sm font-semibold text-canvas">Send</Text>
            </Pressable>
          </View>
          <View className="mt-2 flex-row gap-2">
            <Pressable onPress={() => openSheet("receive")} className="min-h-11 flex-1 items-center justify-center rounded-pill bg-subtle"><Text className="text-sm font-medium text-ink">Receive</Text></Pressable>
            <Pressable onPress={() => router.push("/(tabs)/ramps")} className="min-h-11 flex-1 items-center justify-center rounded-pill bg-subtle"><Text className="text-sm font-medium text-ink">Cash out</Text></Pressable>
          </View>
          {rate ? <Text className="mt-3 text-xs text-ash-gray">1 USD = ₦{rate.midRateNgn.toLocaleString("en-NG")} · Gasless sends, fees sponsored through Privy</Text> : null}
        </View>

        <Pressable onPress={() => router.push("/(tabs)/bills")} className="rounded-[28px] bg-electric-iris p-5">
          <Text className="text-xs font-medium text-white/80">gbam! promo</Text>
          <Text className="mt-2 text-xl font-medium text-white">Pay bills and send naira from one wallet</Text>
          <Text className="mt-1 text-sm text-white/80">Airtime, data, and transfers stay in naira. Bills are coming soon.</Text>
        </Pressable>

        <Pressable onPress={() => openSheet("assistant")} className="flex-row items-center gap-3 rounded-[24px] bg-surface px-4 py-4">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-electric-iris/10">
            <MessageCircle color={palette.iris} size={16} />
          </View>
          <View>
            <Text className="text-sm font-medium text-ink">Ask Gbam</Text>
            <Text className="text-xs text-ash-gray">Balance, activity, card, or cash out</Text>
          </View>
        </Pressable>

        <View>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-medium text-ink">Activity</Text>
            <Pressable onPress={() => router.push("/(tabs)/activity")}><Text className="text-xs font-medium text-electric-iris">View all</Text></Pressable>
          </View>
          <View className="overflow-hidden rounded-[28px] bg-surface">
            {recent.length === 0 ? (
              <View className="p-8">
                <Text className="text-center text-sm font-medium text-ink">No activity yet</Text>
                <Text className="mt-1 text-center text-xs text-ash-gray">Add money to get started. Your sends and receives will land here.</Text>
              </View>
            ) : recent.map((order) => {
              const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
              return (
                <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)} className="min-h-[68px] flex-row items-center justify-between border-b border-border px-4 py-3">
                  <View className="min-w-0 flex-1 pr-3">
                    <Text className="text-sm font-medium text-ink" numberOfLines={1}>{order.counterparty}</Text>
                    <Text className="mt-0.5 text-xs text-ash-gray" numberOfLines={1}>{getOrderStatusLabel(order.type as never, order.status as never)} · {relativeTime(order.createdAt)}</Text>
                  </View>
                  <Text className={`text-sm font-medium ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
