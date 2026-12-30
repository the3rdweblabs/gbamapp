import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useEmbeddedSolanaWallet, usePrivy } from "@privy-io/expo";
import { Redirect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/Logo";
import { ErrorText, Muted, PrimaryButton, Title } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";

export default function OnboardingScreen() {
  const { user, logout } = usePrivy();
  const router = useRouter();
  const solanaWallet = useEmbeddedSolanaWallet();
  const { client, refresh, solanaAddress } = useWalletSession();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!user || solanaAddress || !solanaWallet.create) return;
    void solanaWallet.create().catch((cause) => {
      setError(friendlyError(cause, "Could not create a Solana wallet. Enable Solana embedded wallets in the Privy dashboard."));
    });
  }, [user, solanaAddress, solanaWallet]);

  if (!user) return <Redirect href="/sign-in" />;

  async function createWallet() {
    setBusy(true);
    setError(null);
    try {
      await solanaWallet.create?.();
      await refresh();
    } catch (cause) {
      setError(friendlyError(cause, "Could not create a Solana wallet. Enable Solana embedded wallets in the Privy dashboard."));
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
      setError(friendlyError(cause, "Could not create your account."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 items-center justify-center bg-canvas px-5" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="w-full max-w-lg rounded-3xl border border-border bg-surface p-7">
        <View className="flex-row items-center justify-between">
          <Logo width={96} />
          <Text onPress={() => void logout()} className="text-sm text-ash-gray">Sign out</Text>
        </View>
        <Text className="mt-8 text-xs font-semibold uppercase tracking-wide text-electric-iris">Account setup</Text>
        <View className="mt-2">
          <Title>Make this wallet yours</Title>
        </View>
        <View className="mt-2">
          <Muted>Choose your gbam! payment handle. If you skip, we will create one for you and you can claim a custom handle once later from the account menu.</Muted>
        </View>
        <View className="mt-5 rounded-2xl bg-subtle p-4">
          {solanaAddress ? (
            <>
              <Text className="text-xs text-ash-gray">Privy Solana wallet</Text>
              <Text className="mt-1 font-mono text-ink" style={{ fontSize: 11, lineHeight: 16 }}>{solanaAddress}</Text>
            </>
          ) : (
            <Muted>Your Privy account is ready. Create its Solana wallet to finish setup.</Muted>
          )}
        </View>
        {!solanaAddress ? (
          <View className="mt-5 gap-3">
            {error ? <ErrorText>{error}</ErrorText> : null}
            <PrimaryButton label={busy ? "Creating Solana wallet..." : "Create Solana wallet"} onPress={() => void createWallet()} disabled={busy} tone="iris" />
            <Muted>If wallet creation fails, enable Solana embedded wallets in the Privy dashboard and try again.</Muted>
          </View>
        ) : (
          <View className="mt-5 gap-3">
            <Text className="text-sm font-medium text-ink">Your gbam! handle <Text className="font-normal text-ash-gray">(optional)</Text></Text>
            <View className="flex-row items-center rounded-md border border-border bg-canvas">
              <TextInput value={handle} onChangeText={setHandle} autoCapitalize="none" placeholder="yourname" placeholderTextColor="#8e8e93" maxLength={20} className="min-h-12 flex-1 bg-transparent px-4 text-sm text-ink" />
              <Text className="pr-4 text-sm text-ash-gray">@gbam.sol</Text>
            </View>
            <Muted>Use 3-20 letters, numbers, hyphens, or underscores. This is your gbam! alias, not a paid or registered SNS name.</Muted>
            {error ? <ErrorText>{error}</ErrorText> : null}
            <PrimaryButton
              label={busy ? "Setting up..." : handle.trim() ? "Claim handle and continue" : "Continue with a generated handle"}
              onPress={() => void finish()}
              disabled={busy}
              tone="iris"
            />
          </View>
        )}
      </View>
    </View>
  );
}
