import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { formatNgn, shortAddress } from "@gbam/core";
import { colors, spacing } from "@gbam/theme";
import { Logo } from "@/components/Logo";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function HomeScreen() {
  const router = useRouter();
  const { walletData, loading, error, refresh } = useWalletSession();
  const wallet = walletData?.wallet;
  const usdc = wallet?.balances.USDC ?? 0;
  const usdg = wallet?.balances.USDG ?? 0;
  const cngn = wallet?.balances.cNGN ?? 0;
  const sol = walletData?.solBalance ?? 0;
  const naira = walletData?.nairaBalance ?? 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, gap: spacing.lg }}>
        <Logo width={120} />
        <Muted>Send naira. Gbam! · Money wey dey land gbam! · Transfers are gasless.</Muted>
        <Title>{formatNgn(naira)}</Title>
        <Muted>
          {wallet ? `${shortAddress(wallet.address, 5)} · ${walletData?.network ?? "devnet"}` : "Loading wallet"}
        </Muted>
        <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
          <PrimaryButton label="Add money" onPress={() => router.push("/(tabs)/ramps")} />
          <PrimaryButton label="Send" onPress={() => router.push("/send")} />
          <PrimaryButton label="Receive" onPress={() => router.push("/receive")} />
        </View>
        <Card>
          <Text style={{ color: colors.ink, fontWeight: "600" }}>Balances</Text>
          <Text style={{ color: colors.ink }}>cNGN {cngn.toFixed(4)}</Text>
          <Text style={{ color: colors.ink }}>USDC {usdc.toFixed(4)}</Text>
          <Text style={{ color: colors.ink }}>USDG {usdg.toFixed(4)}</Text>
          <Text style={{ color: colors.ink }}>SOL {sol.toFixed(4)}</Text>
          <Muted>Gasless transfers, sponsored through Privy</Muted>
        </Card>
        {error ? <Text style={{ color: "#b42318" }}>{error}</Text> : null}
        <Pressable onPress={() => void refresh()}>
          <Text style={{ color: colors.electricIris }}>{loading ? "Refreshing..." : "Refresh balances"}</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
