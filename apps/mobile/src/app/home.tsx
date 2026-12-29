import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useEmbeddedSolanaWallet, usePrivy } from "@privy-io/expo";
import { Redirect } from "expo-router";
import { createGbamClient } from "@gbam/client";
import { formatNgn, shortAddress } from "@gbam/core";
import { colors, radii, spacing } from "@gbam/theme";
import { API_URL } from "@/lib/env";

export default function HomeScreen() {
  const { user, getAccessToken, logout } = usePrivy();
  const solanaWallet = useEmbeddedSolanaWallet();
  const [address, setAddress] = useState<string | null>(null);
  const [usdc, setUsdc] = useState<number | null>(null);
  const [usdg, setUsdg] = useState<number | null>(null);
  const [sol, setSol] = useState<number | null>(null);
  const [naira, setNaira] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!API_URL) {
      setError("Set EXPO_PUBLIC_API_URL to the web app origin, for example http://10.0.2.2:3000 on the Android emulator.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const client = createGbamClient({
        baseUrl: API_URL,
        getAccessToken: async () => (await getAccessToken()) ?? null,
      });
      const session = await client.getSession();
      if (session.needsOnboarding || session.needsWallet) {
        const walletAddress = solanaWallet.wallets?.[0]?.address ?? session.linkedWallets?.[0]?.address;
        if (!walletAddress) {
          throw new Error("Privy is still creating your Solana wallet. Try again in a moment.");
        }
        await client.createSession({ address: walletAddress });
      }
      const wallet = await client.getWallet();
      setAddress(wallet.wallet.address);
      setUsdc(wallet.wallet.balances.USDC);
      setUsdg(wallet.wallet.balances.USDG);
      setSol(wallet.solBalance ?? null);
      setNaira(wallet.nairaBalance ?? null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your wallet.");
    } finally {
      setLoading(false);
    }
  }, [getAccessToken, solanaWallet.wallets]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  if (!user) return <Redirect href="/sign-in" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: spacing.lg, paddingTop: 64 }}>
      <Text style={{ fontSize: 24, fontWeight: "600", color: colors.ink }}>Your wallet</Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.lg }} color={colors.electricIris} />
      ) : (
        <View style={{ marginTop: spacing.lg, backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg, gap: spacing.sm }}>
          <Text style={{ color: colors.ashGray }}>Address</Text>
          <Text style={{ color: colors.ink, fontFamily: "monospace" }}>{address ? shortAddress(address, 6) : "Unavailable"}</Text>
          {address && <Text style={{ color: colors.silverMist, fontSize: 12 }}>{address}</Text>}
          <Text style={{ marginTop: spacing.md, color: colors.ashGray }}>Balances</Text>
          <Text style={{ color: colors.ink }}>USDC {usdc?.toFixed(4) ?? "—"}</Text>
          <Text style={{ color: colors.ink }}>USDG {usdg?.toFixed(4) ?? "—"}</Text>
          <Text style={{ color: colors.ink }}>SOL {sol?.toFixed(4) ?? "—"}</Text>
          {typeof naira === "number" && <Text style={{ color: colors.deepVerdant }}>{formatNgn(naira)}</Text>}
          <Text style={{ marginTop: spacing.sm, color: colors.ashGray, fontSize: 12 }}>Network fees are paid in SOL from this wallet.</Text>
        </View>
      )}
      {error && <Text style={{ marginTop: spacing.md, color: "#b42318" }}>{error}</Text>}
      <Pressable
        onPress={() => void load()}
        style={{ marginTop: spacing.lg, minHeight: 44, borderRadius: radii.pill, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ color: colors.canvas }}>Refresh</Text>
      </Pressable>
      <Pressable onPress={() => void logout()} style={{ marginTop: spacing.md, alignItems: "center" }}>
        <Text style={{ color: colors.ashGray }}>Sign out</Text>
      </Pressable>
    </View>
  );
}
