import { Pressable, ScrollView, Text } from "react-native";
import { useRouter } from "expo-router";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@gbam/core";
import { colors, spacing } from "@gbam/theme";
import { Card, Muted, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function ActivityScreen() {
  const router = useRouter();
  const { walletData } = useWalletSession();
  const orders = walletData?.orders ?? [];

  return (
    <Screen>
      <Title>Transactions</Title>
      <Muted>Your transaction history, newest first.</Muted>
      <ScrollView contentContainerStyle={{ paddingVertical: spacing.lg, gap: spacing.sm }}>
        {orders.length === 0 ? <Muted>No activity yet.</Muted> : null}
        {orders.map((order) => (
          <Pressable key={order.id} onPress={() => router.push(`/activity/${order.id}`)}>
            <Card>
              <Text style={{ color: colors.ink, fontWeight: "600" }}>{order.counterparty}</Text>
              <Muted>{formatNgn(order.amountNgn)} · {getOrderStatusLabel(order.type as never, order.status as never)}</Muted>
              <Muted>{relativeTime(order.createdAt)}</Muted>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}
