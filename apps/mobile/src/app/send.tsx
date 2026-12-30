import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useEmbeddedSolanaWallet } from "@privy-io/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowUpRight, Globe, Landmark, Search, ShieldCheck, X } from "lucide-react-native";
import { formatNgn } from "@gbam/core";
import { Field } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";
import { signAndSendPreparedTransaction } from "@/lib/sign-send";

const PRESETS = [1000, 5000, 15000, 50000];
const BANKS = ["GTBank", "Access Bank", "Zenith Bank", "Kuda Microfinance", "OPay", "UBA"];
const CHAINS = ["Base", "Arbitrum", "Optimism", "Ethereum"];

export default function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipient?: string }>();
  const { client, walletData, session, refresh } = useWalletSession();
  const solanaWallet = useEmbeddedSolanaWallet();
  const wallet = walletData?.wallet ?? session?.wallet;
  const rate = walletData?.rate ?? session?.rate;
  const [recipient, setRecipient] = useState(params.recipient ?? "");
  const [amount, setAmount] = useState("5000");
  const [note, setNote] = useState("");
  const [asset, setAsset] = useState<"USDC" | "USDG" | "cNGN">("USDC");
  const [mode, setMode] = useState<"handle" | "bank" | "crosschain">("handle");
  const [bankName, setBankName] = useState(BANKS[0]);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [chain, setChain] = useState(CHAINS[0]);
  const [crossDest, setCrossDest] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const parsed = Number(amount);
  const valid = Number.isFinite(parsed) && parsed >= 100;
  const assetRate = useMemo(() => {
    if (!rate) return 0;
    if (asset === "cNGN") return 1;
    const market = asset === "USDG" ? rate.usdgRateNgn : rate.usdcRateNgn;
    const base = typeof market === "number" && market > 0 ? market : rate.midRateNgn;
    return Number((base * (1 - rate.bufferPct / 100)).toFixed(4));
  }, [asset, rate]);
  const quoted = valid && assetRate > 0 ? Number((parsed / assetRate).toFixed(4)) : 0;
  const available = wallet?.balances[asset] ?? 0;
  const insufficient = quoted > available;
  const canSubmit = mode === "handle" && valid && !insufficient && !busy && recipient.trim().length > 0;

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    setStatus("Resolving recipient...");
    try {
      const resolved = await client.resolveRecipient(recipient.trim());
      setStatus("Creating transfer...");
      const quote = await client.quote({ amountNgn: parsed, type: "send", asset, recipient: resolved.domain });
      const created = await client.createSend({
        type: "send",
        asset,
        amountNgn: parsed,
        reference: quote.reference,
        recipient: resolved.domain,
        note: note.trim() || undefined,
      });
      setStatus("Preparing Solana transfer...");
      const prepared = await client.prepareSend(created.order.id);
      const features = await client.getFeatures();
      let signature: string;
      if (features.gasSponsorship !== false) {
        setStatus("Sponsoring gas through Privy...");
        const sponsored = await client.sponsorSend(created.order.id, prepared.transaction);
        signature = sponsored.signature;
      } else {
        const embedded = solanaWallet.wallets?.[0];
        if (!embedded) throw new Error("Your signed-in Privy Solana wallet is not available. Please sign in again.");
        signature = await signAndSendPreparedTransaction({
          transactionBase64: prepared.transaction,
          network: (walletData?.network ?? "devnet") as "mainnet" | "devnet" | "testnet",
          getProvider: () => embedded.getProvider(),
        });
      }
      await client.confirmSend(created.order.id, signature);
      await refresh();
      setStatus("Transfer confirmed. Fees sponsored through Privy.");
    } catch (cause) {
      setError(friendlyError(cause, "Transfer failed."));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 justify-end bg-black/40 px-3 pb-3">
      <View className="max-h-[92%] rounded-xl bg-surface">
        <Pressable onPress={() => router.back()} className="absolute right-5 top-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-subtle">
          <X color="#0a0a0a" size={16} />
        </Pressable>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingTop: 20 }}>
          <View className="mr-12 flex-row gap-1 rounded-pill bg-subtle p-1">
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
              <View className="justify-center">
                <Field value={recipient} onChangeText={setRecipient} autoCapitalize="none" placeholder="e.g. amaka@gbam.sol" />
                <View className="absolute right-4"><Search color="#6b6b6b" size={16} /></View>
              </View>
            </View>
          ) : null}

          {mode === "bank" ? (
            <View className="gap-3">
              <Text className="text-sm text-ash-gray">Nigerian bank</Text>
              <View className="flex-row flex-wrap gap-2">
                {BANKS.map((bank) => (
                  <Pressable key={bank} onPress={() => setBankName(bank)} className={`rounded-pill px-3 py-2 ${bankName === bank ? "bg-ink" : "bg-subtle"}`}>
                    <Text className={`text-xs ${bankName === bank ? "text-canvas" : "text-ash-gray"}`}>{bank}</Text>
                  </Pressable>
                ))}
              </View>
              <Text className="text-xs text-ash-gray">Account number (10 digits)</Text>
              <Field value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" maxLength={10} />
              <Text className="text-xs text-ash-gray">Verified account name</Text>
              <Field value={accountName} onChangeText={setAccountName} />
              <Text className="text-xs text-ash-gray">Bank cash-outs are coming soon.</Text>
            </View>
          ) : null}

          {mode === "crosschain" ? (
            <View className="gap-3">
              <Text className="text-sm text-ash-gray">Destination chain</Text>
              <View className="flex-row gap-2">
                {CHAINS.map((item) => (
                  <Pressable key={item} onPress={() => setChain(item)} className={`min-h-[38px] flex-1 items-center justify-center rounded-pill ${chain === item ? "bg-ink" : "bg-subtle"}`}>
                    <Text className={`text-xs font-medium ${chain === item ? "text-canvas" : "text-ash-gray"}`}>{item}</Text>
                  </Pressable>
                ))}
              </View>
              <Text className="text-xs text-ash-gray">Destination wallet (cross-chain coming soon)</Text>
              <Field value={crossDest} onChangeText={setCrossDest} autoCapitalize="none" />
            </View>
          ) : null}

          <Text className="text-sm text-ash-gray">Amount (₦)</Text>
          <View className="min-h-[52px] flex-row items-center rounded-lg border border-border bg-canvas px-4">
            <Text className="mr-2 text-lg text-ash-gray">₦</Text>
            <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" className="flex-1 text-xl text-ink" placeholderTextColor="#8e8e93" />
          </View>
          <View className="flex-row flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Pressable key={preset} onPress={() => setAmount(String(preset))} className={`min-h-[34px] rounded-pill px-3 ${Number(amount) === preset ? "bg-ink" : "bg-subtle"}`}>
                <Text className={`text-xs ${Number(amount) === preset ? "text-canvas" : "text-ash-gray"}`}>₦{preset.toLocaleString("en-NG")}</Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-1.5 rounded-lg bg-subtle p-4">
            <View className="flex-row justify-between"><Text className="text-xs text-ash-gray">You spend</Text><Text className="text-xs font-medium text-ink">{quoted.toFixed(4)} {asset}</Text></View>
            <View className="flex-row justify-between gap-3">
              <Text className="text-xs text-ash-gray">Locked rate vs mid-market</Text>
              <Text className="flex-1 text-right text-xs text-ink">1 {asset} ≈ ₦{(assetRate || 0).toLocaleString("en-NG")} (USD/NGN mid: ₦{(rate?.midRateNgn ?? 0).toLocaleString("en-NG")} · {rate?.bufferPct ?? 0}% spread)</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1"><ShieldCheck color="#15846e" size={14} /><Text className="text-xs text-ash-gray">Network fee</Text></View>
              <Text className="text-xs font-medium text-ash-gray">Gasless. Fees sponsored through Privy</Text>
            </View>
          </View>

          {mode !== "bank" ? (
            <View className="gap-1.5">
              <Text className="text-xs text-ash-gray">Message / Note (optional)</Text>
              <Field value={note} onChangeText={setNote} maxLength={80} placeholder="Money moves like messages..." />
            </View>
          ) : null}

          {insufficient ? <Text className="text-xs text-red-600">Insufficient {asset} balance. Available: {available.toFixed(4)} {asset}.</Text> : null}
          {status ? <Text className="text-xs text-ash-gray">{status}</Text> : null}
          {error ? <Text className="text-xs text-red-600">{error}</Text> : null}

          <Pressable onPress={() => void submit()} disabled={!canSubmit} className={`min-h-12 items-center justify-center rounded-pill bg-ink ${canSubmit ? "" : "opacity-40"}`}>
            <Text className="text-sm font-medium text-canvas">{busy ? "Sending..." : `Send ${valid ? formatNgn(parsed) : ""}`}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}
