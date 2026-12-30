import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useEmbeddedSolanaWallet } from "@privy-io/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowUpRight, Globe, Landmark } from "lucide-react-native";
import { ErrorText, Field, Muted } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";
import { signAndSendPreparedTransaction } from "@/lib/sign-send";

export default function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipient?: string }>();
  const { client, walletData, refresh } = useWalletSession();
  const solanaWallet = useEmbeddedSolanaWallet();
  const [recipient, setRecipient] = useState(params.recipient ?? "");
  const [amount, setAmount] = useState("5000");
  const [asset, setAsset] = useState<"USDC" | "USDG" | "cNGN">("USDC");
  const [mode, setMode] = useState<"handle" | "bank" | "crosschain">("handle");
  const wallet = walletData?.wallet;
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
    <View className="flex-1 bg-canvas px-4 pt-14">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="gap-5 rounded-xl bg-surface p-5">
          <View className="flex-row gap-1 rounded-pill bg-subtle p-1">
            {([
              { id: "handle", label: "@gbam.sol", Icon: ArrowUpRight },
              { id: "bank", label: "NGN Bank", Icon: Landmark },
              { id: "crosschain", label: "Cross-chain", Icon: Globe },
            ] as const).map(({ id, label, Icon }) => (
              <Pressable key={id} onPress={() => setMode(id)} className={`min-h-10 flex-1 flex-row items-center justify-center gap-1 rounded-pill ${mode === id ? "bg-surface" : ""}`}>
                <Icon color={mode === id ? "#0a0a0a" : "#6b6b6b"} size={14} />
                <Text className={`text-xs font-medium ${mode === id ? "text-ink" : "text-ash-gray"}`}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text className="text-xs text-ash-gray">Pay from stablecoin balance</Text>
          <View className="flex-row gap-2">
            {(["USDC", "USDG", "cNGN"] as const).map((coin) => (
              <Pressable key={coin} onPress={() => setAsset(coin)} className={`min-h-12 flex-1 flex-row items-center justify-between rounded-lg border px-3 ${asset === coin ? "border-electric-iris bg-electric-iris/5" : "border-border bg-canvas"}`}>
                <Text className="text-sm font-medium text-ink">{coin}</Text>
                <Text className="font-mono text-xs text-ink">{(wallet?.balances[coin] ?? 0).toFixed(2)}</Text>
              </Pressable>
            ))}
          </View>
          {mode === "handle" ? (
            <View className="gap-2">
              <Text className="text-sm text-ash-gray">Recipient (@gbam.sol handle or Solana address)</Text>
              <Field value={recipient} onChangeText={setRecipient} autoCapitalize="none" placeholder="e.g. amaka@gbam.sol" />
              <Pressable onPress={() => router.push("/scan")}><Text className="text-xs font-medium text-electric-iris">Scan QR</Text></Pressable>
            </View>
          ) : (
            <Text className="text-sm leading-6 text-ash-gray">{mode === "bank" ? "Bank cash-outs are coming soon. Stablecoin settlement and the bank payout service are not connected yet." : "Cross-chain sends are coming soon. CCTP and NEAR Intents are not connected yet."}</Text>
          )}
          <Text className="text-sm text-ash-gray">Amount (₦)</Text>
          <Field value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="5000" />
          <View className="flex-row gap-2">
            {["1000", "5000", "15000", "50000"].map((preset) => (
              <Pressable key={preset} onPress={() => setAmount(preset)} className={`min-h-8 flex-1 items-center justify-center rounded-pill ${amount === preset ? "bg-ink" : "bg-subtle"}`}>
                <Text className={`text-xs font-medium ${amount === preset ? "text-canvas" : "text-ink"}`}>₦{Number(preset).toLocaleString("en-NG")}</Text>
              </Pressable>
            ))}
          </View>
          {status ? <Muted>{status}</Muted> : null}
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Pressable onPress={() => void submit()} disabled={busy || mode !== "handle"} className="min-h-12 items-center justify-center rounded-pill bg-ink">
            <Text className="text-sm font-medium text-canvas">{busy ? "Sending..." : "Send"}</Text>
          </Pressable>
          <Pressable onPress={() => router.back()}><Text className="text-center text-sm text-ash-gray">Back</Text></Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
