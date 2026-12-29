import { Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { formatNgn, getOrderStatusLabel, shortAddress } from "@gbam/core";
import { colors } from "@gbam/theme";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { walletData } = useWalletSession();
  const order = walletData?.orders?.find((item) => item.id === id);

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
      <Muted>{order.routeLabel ?? "Solana transfer"}</Muted>
      <Card>
        <Text style={{ color: colors.ink }}>{order.amountUsdc.toFixed(4)} {order.asset}</Text>
        <Text style={{ color: colors.ink }}>{order.counterparty}</Text>
        <Muted>{getOrderStatusLabel(order.type as never, order.status as never)}</Muted>
        <Muted>{order.feeSponsored === false ? "Network fee paid in SOL" : "Gasless, sponsored through Privy"}</Muted>
        {order.solanaSignature ? <Muted>{shortAddress(order.solanaSignature, 8)}</Muted> : null}
        {order.note ? <Muted>{order.note}</Muted> : null}
      </Card>
      <PrimaryButton label="Back" onPress={() => router.back()} />
    </Screen>
  );
}
