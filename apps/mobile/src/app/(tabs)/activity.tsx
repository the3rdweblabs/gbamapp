import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ArrowDownLeft, ArrowUpRight, Receipt, Smartphone } from "lucide-react-native";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

const FILTERS = ["all", "sent", "received", "bills", "earn", "swap"] as const;

export default function ActivityScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { walletData, session } = useWalletSession();
  const orders = walletData?.orders ?? session?.orders ?? [];
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const palette = usePalette();
  const rows = orders.filter((order) => {
    const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
    const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
    if (filter === "bills") return bill;
    if (filter === "received") return inbound && !bill;
    if (filter === "sent") return !inbound && !bill;
    if (filter === "earn" || filter === "swap") return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 16 }}>
        <Pressable onPress={() => router.replace("/(tabs)")}><Text className="text-sm text-ash-gray">Back to home</Text></Pressable>
        <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>All activity</Text>
        <View className="flex-row flex-wrap gap-2">
          {FILTERS.map((id) => (
            <Pressable key={id} onPress={() => setFilter(id)} className={`min-h-9 items-center justify-center rounded-pill px-3 ${filter === id ? "bg-electric-iris" : "bg-surface"}`}>
              <Text className={`text-xs font-medium capitalize ${filter === id ? "text-white" : "text-ash-gray"}`}>{id}</Text>
            </Pressable>
          ))}
        </View>
        <View className="overflow-hidden rounded-[28px] bg-surface">
          {rows.length === 0 ? (
            <View className="items-center p-10">
              <Receipt color={palette.ash} size={24} />
              <Text className="mt-3 text-center text-sm font-medium text-ink">Nothing in this filter yet</Text>
              <Text className="mt-1 text-center text-xs text-ash-gray">Sends, receives, and bills will land here.</Text>
            </View>
          ) : rows.map((order) => {
            const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
            const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
            return (
              <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)} className="min-h-[72px] flex-row items-center justify-between gap-3 border-b border-border px-4 py-3">
                <View className="flex-row items-center gap-3">
                  <View className={`h-10 w-10 items-center justify-center rounded-full ${inbound ? "bg-deep-verdant/15" : "bg-electric-iris/15"}`}>
                    {bill ? <Smartphone color={palette.iris} size={16} /> : inbound ? <ArrowDownLeft color="#15846e" size={16} /> : <ArrowUpRight color={palette.iris} size={16} />}
                  </View>
                  <View className="max-w-[180px]">
                    <Text className="text-sm font-medium text-ink" numberOfLines={1}>{order.counterparty}</Text>
                    <Text className="mt-0.5 text-xs text-ash-gray" numberOfLines={1}>{getOrderStatusLabel(order.type as never, order.status as never)} · {relativeTime(order.createdAt)}</Text>
                  </View>
                </View>
                <Text className={`text-sm font-medium ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
