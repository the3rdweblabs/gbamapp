import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ArrowLeft, Receipt, RefreshCw } from "lucide-react-native";
import { formatNgn, getOrderStatusLabel } from "@gbam/core";
import { AppHeader } from "@/components/AppHeader";
import { useWalletSession } from "@/lib/wallet-session";
import { useState } from "react";
import { usePalette } from "@/lib/colors";

export default function ActivityScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { walletData, session, refresh } = useWalletSession();
  const orders = walletData?.orders ?? session?.orders ?? [];
  const [filter, setFilter] = useState<"all" | "bills" | "transfers">("all");
  const palette = usePalette();
  const filtered = orders.filter((order) => {
    const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
    if (filter === "bills") return bill;
    if (filter === "transfers") return !bill;
    return true;
  });

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }}>
        <Pressable onPress={() => router.replace("/(tabs)")} className="flex-row items-center gap-2">
          <ArrowLeft color={palette.ash} size={16} />
          <Text className="text-sm text-ash-gray">Back to home</Text>
        </Pressable>
        <View className="flex-row items-end justify-between">
          <View>
            <Text className="text-ink" style={{ fontSize: 30, lineHeight: 45, letterSpacing: -0.9 }}>Transactions</Text>
            <Text className="mt-1 text-sm text-ash-gray" style={{ lineHeight: 20 }}>Your transaction history, newest first.</Text>
          </View>
          <Pressable onPress={() => void refresh()}><RefreshCw color={palette.ash} size={16} /></Pressable>
        </View>
        <View className="flex-row self-start rounded-pill bg-subtle p-1">
          {(["all", "bills", "transfers"] as const).map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} className={`min-h-[34px] items-center justify-center rounded-pill px-4 ${filter === item ? "bg-surface" : ""}`}>
              <Text className={`text-xs font-medium ${filter === item ? "text-ink" : "text-ash-gray"}`}>{item === "all" ? "All" : item === "bills" ? "Bills" : "Transfers"}</Text>
            </Pressable>
          ))}
        </View>
        {filtered.length === 0 ? (
          <View className="items-center rounded-xl bg-surface p-10">
            <Receipt color={palette.ash} size={24} />
            <Text className="mt-3 text-sm font-medium text-ink">No transactions yet</Text>
          </View>
        ) : (
          <View className="overflow-hidden rounded-xl bg-surface">
            {filtered.map((order) => {
              const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
              const date = new Date(order.createdAt);
              return (
                <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)} className="min-h-[72px] flex-row items-center justify-between px-5 py-3">
                  <View className="min-w-0 flex-1">
                    <Text className="text-sm font-medium text-ink">{order.counterparty}</Text>
                    <Text className="mt-1 text-xs text-ash-gray">{date.toLocaleDateString("en-NG", { day: "numeric", month: "short" })} · {getOrderStatusLabel(order.type as never, order.status as never)}</Text>
                  </View>
                  <View className="items-end">
                    <Text className={`text-sm font-medium ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</Text>
                    <Text className="mt-1 text-xs text-ash-gray">{order.amountUsdc.toFixed(4)} {order.asset}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
