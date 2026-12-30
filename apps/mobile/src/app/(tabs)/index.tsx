import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ArrowDownLeft, ArrowUpRight, ChevronsUpDown, Eye, EyeOff, Plus, QrCode, Receipt, RefreshCw, Send, Smartphone } from "lucide-react-native";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { ErrorText, Muted } from "@/components/ui";
import { useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

export default function HomeScreen() {
  const router = useRouter();
  const { openSheet } = useSheets();
  const { logout } = usePrivy();
  const { walletData, session, loading, error, refresh } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const orders = walletData?.orders ?? session?.orders ?? [];
  const [filter, setFilter] = useState<"all" | "bills" | "transfers">("all");
  const [hide, setHide] = useState(false);
  const palette = usePalette();
  const filtered = orders.filter((order) => {
    const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
    if (filter === "bills") return bill;
    if (filter === "transfers") return !bill;
    return true;
  }).slice(0, 4);
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const cngn = wallet?.balances.cNGN ?? 0;
  const naira = walletData?.nairaBalance ?? session?.nairaBalance ?? 0;
  const network = walletData?.network ?? session?.network ?? "devnet";
  const status = walletData?.balanceStatus ?? session?.balanceStatus ?? "unavailable";
  const rate = walletData?.rate ?? session?.rate;

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 40 }}>
        <View className="items-center gap-4 pt-1">
          <Text className="text-center text-xs font-medium text-ash-gray" style={{ letterSpacing: 0.12 }}>
            Send naira. Gbam! · Money wey dey land gbam! · <Text className="text-deep-verdant">Transfers are gasless. Fees are sponsored through Privy.</Text>
          </Text>
          <View className="flex-row items-center gap-2 pt-1">
            <Text className="text-sm text-ash-gray">Balance</Text>
            <Text className={`rounded-pill px-2 py-0.5 text-[10px] uppercase ${status === "live" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
              {network} · {status === "live" ? "live" : status === "stale" ? "last synced" : "sync unavailable"}
            </Text>
            <Pressable onPress={() => setHide((value) => !value)}>{hide ? <EyeOff color={palette.ash} size={16} /> : <Eye color={palette.ash} size={16} />}</Pressable>
          </View>
          <Text className="text-ink" style={{ fontSize: 48, lineHeight: 48, letterSpacing: -1.92 }}>{hide ? "₦••••••" : formatNgn(naira ?? 0)}</Text>
          <View className="min-h-9 flex-row items-center gap-2 rounded-pill bg-subtle px-4">
            <View className="h-2 w-2 rounded-full bg-electric-iris" />
            <Text className="text-xs font-medium text-ink">{hide ? "••••" : `${(usdc + usdg + cngn).toFixed(2)} USDC + USDG + cNGN`}</Text>
            <ChevronsUpDown color={palette.ash} size={14} />
          </View>
          <View className="flex-row flex-wrap items-center justify-center gap-3 pt-2">
            <Pressable onPress={() => router.push("/(tabs)/ramps")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-ink px-6">
              <Plus color={palette.onInk} size={16} />
              <Text className="text-sm font-medium text-canvas">Add money</Text>
            </Pressable>
            <Pressable onPress={() => openSheet("send")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-surface px-6" style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
              <Send color={palette.ink} size={16} />
              <Text className="text-sm font-medium text-ink">Send</Text>
            </Pressable>
            <Pressable onPress={() => openSheet("receive")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-surface px-6" style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
              <QrCode color={palette.ink} size={16} />
              <Text className="text-sm font-medium text-ink">Receive</Text>
            </Pressable>
          </View>
          <View className="flex-row flex-wrap items-center justify-center gap-2 pt-1">
            <Text className="text-xs font-medium text-deep-verdant">Gasless transfers, sponsored through Privy</Text>
            {rate ? <Text className="text-xs text-ash-gray">·</Text> : null}
            {rate ? <Text className="text-xs text-ash-gray">1 USD = ₦{rate.midRateNgn.toLocaleString("en-NG")}</Text> : null}
            {wallet?.provider ? <Text className="text-xs text-ash-gray">·</Text> : null}
            {wallet?.provider ? <Text className="text-xs text-ash-gray underline">{wallet.provider}</Text> : null}
          </View>
        </View>

        <View className="gap-3">
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="flex-row items-center gap-2">
              <Text className="text-base font-medium text-ink">Activity</Text>
              <Pressable onPress={() => void refresh()}><RefreshCw color={palette.ash} size={14} /></Pressable>
              <Pressable onPress={() => router.push("/(tabs)/activity")}><Text className="text-xs font-medium text-ash-gray">View all</Text></Pressable>
            </View>
            <View className="flex-row rounded-pill bg-subtle p-1">
              {(["all", "bills", "transfers"] as const).map((item) => (
                <Pressable key={item} onPress={() => setFilter(item)} className={`min-h-[30px] items-center justify-center rounded-pill px-3 ${filter === item ? "bg-surface" : ""}`}>
                  <Text className={`text-xs font-medium ${filter === item ? "text-ink" : "text-ash-gray"}`}>{item === "all" ? "All" : item === "bills" ? "Bills" : "Transfers"}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View className="overflow-hidden rounded-xl bg-surface">
            {filtered.length === 0 ? (
              <View className="items-center gap-3 p-10">
                <View className="h-11 w-11 items-center justify-center rounded-full bg-subtle"><Receipt color={palette.ash} size={20} /></View>
                <Text className="text-sm font-medium text-ink">No activity yet</Text>
                <Text className="text-center text-xs text-ash-gray">Add money to get started. Your sends and receives will land here.</Text>
                <Pressable onPress={() => router.push("/(tabs)/ramps")} className="min-h-[38px] rounded-pill border border-border bg-surface px-5">
                  <Text className="text-xs font-medium text-ink">Add money</Text>
                </Pressable>
              </View>
            ) : (
              filtered.map((order) => {
                const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
                const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
                return (
                  <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)} className="min-h-[70px] flex-row items-center justify-between gap-3 border-b border-border px-4 py-3">
                    <View className="flex-row items-center gap-3">
                      <View className={`h-10 w-10 items-center justify-center rounded-full ${inbound ? "bg-deep-verdant/15" : "bg-subtle"}`}>
                        {bill ? <Smartphone color={palette.ink} size={16} /> : inbound ? <ArrowDownLeft color="#15846e" size={16} /> : <ArrowUpRight color={palette.ink} size={16} />}
                      </View>
                      <View>
                        <Text className="text-sm font-medium text-ink">{order.counterparty}</Text>
                        <Text className="mt-0.5 text-xs text-ash-gray">{order.asset} · {getOrderStatusLabel(order.type as never, order.status as never)} · {relativeTime(order.createdAt)}</Text>
                      </View>
                    </View>
                    <View className="items-end">
                      <Text className={`text-sm font-medium ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</Text>
                      <Text className="text-xs text-ash-gray">{order.amountUsdc.toFixed(4)} {order.asset}</Text>
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>
        </View>
        {error ? <ErrorText>{error}</ErrorText> : null}
        {loading ? <Muted>Refreshing...</Muted> : null}
      </ScrollView>
    </View>
  );
}
