import { useState } from "react";
import { View } from "react-native";
import { useEmbeddedSolanaWallet } from "@privy-io/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { spacing } from "@gbam/theme";
import { ErrorText, Field, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";
import { signAndSendPreparedTransaction } from "@/lib/sign-send";

export default function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipient?: string }>();
  const { client, walletData, refresh } = useWalletSession();
  const solanaWallet = useEmbeddedSolanaWallet();
  const [recipient, setRecipient] = useState(params.recipient ?? "");
  const [amount, setAmount] = useState("");
  const [asset, setAsset] = useState<"USDC" | "USDG" | "cNGN">("USDC");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const amountNgn = Number(amount);
    if (!Number.isFinite(amountNgn) || amountNgn < 50) {
      setError("Enter an amount of at least ₦50.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Resolving recipient...");
    try {
      const resolved = await client.resolveRecipient(recipient.trim());
      setStatus("Creating transfer...");
      const quote = await client.quote({ amountNgn, type: "send", asset, recipient: resolved.domain });
      const created = await client.createSend({
        type: "send",
        asset,
        amountNgn,
        reference: quote.reference,
        recipient: resolved.domain,
      });
      setStatus("Preparing Solana transfer...");
      const prepared = await client.prepareSend(created.order.id);
      const features = await client.getFeatures();
      let signature: string;
      if (features.gasSponsorship !== false) {
        // @privy-io/expo has no sponsor flag. Relay the prepared transfer through
        // the API so Privy can sponsor it. No fee-payer key lives in the app.
        setStatus("Sponsoring gas through Privy...");
        const sponsored = await client.sponsorSend(created.order.id, prepared.transaction);
        signature = sponsored.signature;
      } else {
        const wallet = solanaWallet.wallets?.[0];
        if (!wallet) throw new Error("Your signed-in Privy Solana wallet is not available. Please sign in again.");
        setStatus("Confirm in Privy...");
        signature = await signAndSendPreparedTransaction({
          transactionBase64: prepared.transaction,
          network: (walletData?.network ?? "devnet") as "mainnet" | "devnet" | "testnet",
          getProvider: () => wallet.getProvider(),
        });
      }
      setStatus("Verifying on Solana...");
      await client.confirmSend(created.order.id, signature);
      await refresh();
      setStatus(
        features.gasSponsorship !== false
          ? "Transfer confirmed. Fees sponsored through Privy."
          : "Transfer confirmed. Network fee paid in SOL."
      );
    } catch (cause) {
      setError(friendlyError(cause, "Transfer failed."));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Send</Title>
      <Muted>Send to a @gbam.sol handle or Solana address. Transfers are gasless, with fees sponsored through Privy.</Muted>
      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <Field value={recipient} onChangeText={setRecipient} autoCapitalize="none" placeholder="Handle or address" />
        <PrimaryButton label="Scan QR" onPress={() => router.push("/scan")} />
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <PrimaryButton label="USDC" onPress={() => setAsset("USDC")} />
          <PrimaryButton label="USDG" onPress={() => setAsset("USDG")} />
          <PrimaryButton label="cNGN" onPress={() => setAsset("cNGN")} />
        </View>
        <Muted>Selected asset: {asset}</Muted>
        <Field value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount (₦)" />
        {status ? <Muted>{status}</Muted> : null}
        {error ? <ErrorText>{error}</ErrorText> : null}
        <PrimaryButton label={busy ? "Sending..." : "Send"} onPress={() => void submit()} disabled={busy} />
        <PrimaryButton label="Back" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
