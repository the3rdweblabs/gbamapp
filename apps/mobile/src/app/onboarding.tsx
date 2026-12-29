import { useState } from "react";
import { Text, View } from "react-native";
import { useEmbeddedSolanaWallet, usePrivy } from "@privy-io/expo";
import { Redirect, useRouter } from "expo-router";
import { colors, spacing } from "@gbam/theme";
import { Logo } from "@/components/Logo";
import { Field, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function OnboardingScreen() {
  const { user, logout } = usePrivy();
  const router = useRouter();
  const solanaWallet = useEmbeddedSolanaWallet();
  const { client, refresh, solanaAddress } = useWalletSession();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return <Redirect href="/sign-in" />;

  async function createWallet() {
    setBusy(true);
    setError(null);
    try {
      await solanaWallet.create?.();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create a Solana wallet.");
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (!solanaAddress) {
      setError("Privy is still creating your Solana wallet. Try again in a moment.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await client.createSession({
        address: solanaAddress,
        publicHandle: handle.trim() || undefined,
      });
      await refresh();
      router.replace("/(tabs)");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Logo width={120} />
        <Text onPress={() => void logout()} style={{ color: colors.ashGray }}>Sign out</Text>
      </View>
      <Text style={{ marginTop: spacing.xl, color: colors.electricIris, fontWeight: "600", fontSize: 12 }}>ACCOUNT SETUP</Text>
      <Title>Make this wallet yours</Title>
      <Muted>Choose your gbam! payment handle. If you skip, we will create one for you and you can claim a custom handle once later in Settings.</Muted>
      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <Muted>{solanaAddress ? `Privy Solana wallet ${solanaAddress}` : "Your Privy account is ready. Create its Solana wallet to finish setup."}</Muted>
        {!solanaAddress ? (
          <PrimaryButton label={busy ? "Creating Solana wallet..." : "Create Solana wallet"} onPress={() => void createWallet()} disabled={busy} />
        ) : (
          <>
            <Field value={handle} onChangeText={setHandle} autoCapitalize="none" placeholder="yourname" maxLength={20} />
            <Muted>Use 3-20 letters, numbers, hyphens, or underscores. This is your gbam! alias, not a paid or registered SNS name.</Muted>
            <PrimaryButton
              label={busy ? "Setting up..." : handle.trim() ? "Claim handle and continue" : "Continue with a generated handle"}
              onPress={() => void finish()}
              disabled={busy}
            />
          </>
        )}
        {error ? <Text style={{ color: "#b42318" }}>{error}</Text> : null}
      </View>
    </Screen>
  );
}
