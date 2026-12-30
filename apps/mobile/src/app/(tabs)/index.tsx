import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Plus, QrCode, RefreshCw, Send } from "lucide-react-native";
import { formatNgn, getOrderStatusLabel, relativeTime, shortAddress } from "@gbam/core";
import { Logo } from "@/components/Logo";
import { ErrorText, Muted } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function HomeScreen() {
  const router = useRouter();
  const { walletData, session, loading, error, refresh, solanaAddress } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const orders = (walletData?.orders ?? session?.orders ?? []).slice(0, 4);
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const cngn = wallet?.balances.cNGN ?? 0;
  const naira = walletData?.nairaBalance ?? session?.nairaBalance ?? 0;
  const network = walletData?.network ?? session?.network ?? "devnet";
  const rate = walletData?.rate ?? session?.rate;

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32, gap: 28 }}>
        <Logo width={108} />
        <View className="items-center gap-3">
          <Muted>Send naira. Gbam! · Money wey dey land gbam! · Transfers are gasless.</Muted>
          <View className="flex-row items-center gap-2">
            <Text className="text-sm text-ash-gray">Balance</Text>
            <Text className="rounded-pill bg-emerald-100 px-2 py-0.5 text-[10px] uppercase text-emerald-800">{network}</Text>
          </View>
          <Text className="text-[52px] leading-none tracking-tight text-ink">{formatNgn(naira ?? 0)}</Text>
          <Text className="text-xs text-ash-gray">
            {wallet ? `${shortAddress(wallet.address, 5)} · ${wallet.publicHandle ?? wallet.handle}` : solanaAddress ? shortAddress(solanaAddress, 5) : "Loading wallet"}
          </Text>
          <View className="rounded-pill bg-subtle px-4 py-2">
            <Text className="text-xs font-medium text-ink">{(usdc + usdg + cngn).toFixed(2)} USDC + USDG + cNGN</Text>
          </View>
          <View className="flex-row flex-wrap items-center justify-center gap-3 pt-1">
            <Pressable onPress={() => router.push("/(tabs)/ramps")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-ink px-6">
              <Plus color="#f6f6f6" size={16} />
              <Text className="text-sm font-medium text-canvas">Add money</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/send")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-surface px-6">
              <Send color="#0a0a0a" size={16} />
              <Text className="text-sm font-medium text-ink">Send</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/receive")} className="min-h-12 flex-row items-center gap-2 rounded-pill bg-surface px-6">
              <QrCode color="#0a0a0a" size={16} />
              <Text className="text-sm font-medium text-ink">Receive</Text>
            </Pressable>
          </View>
          <Text className="text-xs font-medium text-deep-verdant">Gasless transfers, sponsored through Privy</Text>
          {rate ? <Text className="text-xs text-ash-gray">1 USD = ₦{rate.midRateNgn.toLocaleString("en-NG")}</Text> : null}
        </View>

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-medium text-ink">Activity</Text>
            <Pressable onPress={() => void refresh()} className="p-2">
              <RefreshCw color="#6b6b6b" size={16} />
            </Pressable>
          </View>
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
                  <Muted>{formatNgn(order.amountNgn)} · {getOrderStatusLabel(order.type as never, order.status as never)} · {relativeTime(order.createdAt)}</Muted>
                </Pressable>
              ))
            )}
          </View>
        </View>
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Pressable onPress={() => void refresh()}>
          <Text className="text-sm text-electric-iris">{loading ? "Refreshing..." : "Refresh balances"}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
