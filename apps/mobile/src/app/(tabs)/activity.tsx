import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@gbam/core";
import { Muted, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function ActivityScreen() {
  const router = useRouter();
  const { walletData, session } = useWalletSession();
  const orders = walletData?.orders ?? session?.orders ?? [];

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32, gap: 16 }}>
        <Title>Transactions</Title>
        <Muted>Your transaction history, newest first.</Muted>
        <View className="overflow-hidden rounded-xl bg-surface">
          {orders.length === 0 ? (
            <View className="items-center gap-2 p-8">
              <Text className="text-sm font-medium text-ink">No activity yet</Text>
              <Muted>Add money to get started. Your sends and receives will land here.</Muted>
            </View>
          ) : (
            orders.map((order) => (
              <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)} className="border-b border-border px-4 py-3">
                <Text className="text-sm font-medium text-ink">{order.counterparty}</Text>
                <Muted>{formatNgn(order.amountNgn)} · {getOrderStatusLabel(order.type as never, order.status as never)}</Muted>
                <Muted>{relativeTime(order.createdAt)}</Muted>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
