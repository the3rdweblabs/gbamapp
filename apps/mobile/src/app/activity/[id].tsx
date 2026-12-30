import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { formatNgn, getOrderStatusLabel, shortAddress } from "@gbam/core";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { walletData, session } = useWalletSession();
  const order = (walletData?.orders ?? session?.orders)?.find((item) => item.id === id);

  if (!order) {
    return (
      <Screen>
        <Title>Transaction</Title>
        <Muted>This activity record is not available.</Muted>
        <PrimaryButton label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{formatNgn(order.amountNgn)}</Title>
      <View className="mt-2">
        <Muted>{order.routeLabel ?? "Solana transfer"}</Muted>
      </View>
      <View className="mt-5">
        <Card>
          <Text className="text-sm text-ink">{order.amountUsdc.toFixed(4)} {order.asset}</Text>
          <Text className="text-sm text-ink">{order.counterparty}</Text>
          <Muted>{getOrderStatusLabel(order.type as never, order.status as never)}</Muted>
          <Muted>{order.feeSponsored === false ? "Network fee paid in SOL" : "Gasless, sponsored through Privy"}</Muted>
          {order.solanaSignature ? <Muted>{shortAddress(order.solanaSignature, 8)}</Muted> : null}
          {order.note ? <Muted>{order.note}</Muted> : null}
        </Card>
      </View>
      <View className="mt-4">
        <PrimaryButton label="Back" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
