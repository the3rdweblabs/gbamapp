import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useEmbeddedSolanaWallet } from "@privy-io/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowUpRight, Globe, Landmark, Search, ShieldCheck, X } from "lucide-react-native";
import { formatNgn } from "@gbam/core";
import { Field } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useSheetMaxHeight, useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { signAndSendPreparedTransaction } from "@/lib/sign-send";
import { usePalette } from "@/lib/colors";

const PRESETS = [1000, 5000, 15000, 50000];
const BANKS = ["GTBank", "Access Bank", "Zenith Bank", "Kuda Microfinance", "OPay", "UBA"];
const CHAINS = ["Base", "Arbitrum", "Optimism", "Ethereum"];

export function SendSheet({ recipient: initialRecipient, onClose }: { recipient?: string; onClose: () => void }) {
  const { client, walletData, session, refresh } = useWalletSession();
  const solanaWallet = useEmbeddedSolanaWallet();
  const wallet = walletData?.wallet ?? session?.wallet;
  const rate = walletData?.rate ?? session?.rate;
  const [recipient, setRecipient] = useState(initialRecipient ?? "");
  const [amount, setAmount] = useState("5000");
  const [note, setNote] = useState("");
  const [asset, setAsset] = useState<"USDC" | "USDG" | "cNGN">("USDC");
  const [mode, setMode] = useState<"handle" | "bank" | "crosschain">("handle");
  const [bankName, setBankName] = useState(BANKS[0]);
  const [bankOpen, setBankOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState("0149281740");
  const [accountName, setAccountName] = useState("Chidi Okafor");
  const [chain, setChain] = useState(CHAINS[0]);
  const [crossDest, setCrossDest] = useState("0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const palette = usePalette();
  const maxHeight = useSheetMaxHeight();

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
  const validBank = bankName.trim().length > 1 && /^\d{10}$/.test(accountNumber.replace(/\D/g, ""));
  const validCrossChain = crossDest.trim().length >= 10;
  const canSubmit = valid && !insufficient && !busy && (
    (mode === "handle" && recipient.trim().length > 0) ||
    (mode === "bank" && validBank) ||
    (mode === "crosschain" && validCrossChain)
  );

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    setStatus("Resolving recipient...");
    try {
      if (mode === "crosschain") {
        throw new Error("Cross-chain transfers are not enabled yet. Choose a Solana recipient instead.");
      }
      if (mode === "bank") {
        const data = await client.walletAction({
          action: "cashout",
          handle: wallet?.handle,
          asset,
          amountNgn: parsed,
          bankName,
          accountNumber: accountNumber.replace(/\D/g, ""),
          accountName,
          routeLabel: "Nigerian Bank NIP (Licensed Partner Sandbox)",
        });
        if (data.error) throw new Error(data.error);
        await refresh();
        setStatus("Transfer confirmed. Fees sponsored through Privy.");
        return;
      }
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
      <View className="rounded-[24px] bg-surface" style={{ maxHeight, shadowColor: "#000", shadowOpacity: 0.045, shadowRadius: 16, shadowOffset: { width: 0, height: 2 } }}>
        <Pressable onPress={onClose} className="absolute right-5 top-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-subtle">
          <X color={palette.ink} size={16} />
        </Pressable>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16, gap: 24 }} showsVerticalScrollIndicator={false}>
          <View className="flex-row gap-1 rounded-pill bg-subtle p-1">
            {([
              { id: "handle", label: "@gbam.sol", Icon: ArrowUpRight },
              { id: "bank", label: "NGN Bank", Icon: Landmark },
              { id: "crosschain", label: "Cross-chain", Icon: Globe },
            ] as const).map(({ id, label, Icon }) => (
              <Pressable key={id} onPress={() => setMode(id)} className={`min-h-10 min-w-0 flex-1 flex-row items-center justify-center gap-1.5 overflow-hidden rounded-pill ${mode === id ? "bg-surface" : ""}`}>
                <Icon color={mode === id ? palette.ink : palette.ash} size={14} />
                <Text numberOfLines={1} className={`shrink text-xs font-medium ${mode === id ? "text-ink" : "text-ash-gray"}`}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-2">
            <Text className="text-xs text-ash-gray">Pay from stablecoin balance</Text>
            <View className="flex-row gap-2.5">
              {(["USDC", "USDG", "cNGN"] as const).map((coin) => (
                <Pressable key={coin} onPress={() => setAsset(coin)} className={`min-h-12 min-w-0 flex-1 flex-row items-center justify-between rounded-2xl border px-4 ${asset === coin ? "border-electric-iris bg-electric-iris/5" : "border-border bg-canvas"}`}>
                  <Text className="text-sm font-medium text-ink">{coin}</Text>
                  <Text className="font-mono text-xs text-ink">{(wallet?.balances[coin] ?? 0).toFixed(2)}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {mode === "handle" ? (
            <View className="gap-2.5">
              <Text className="text-sm text-ash-gray">Recipient (@gbam.sol handle or Solana address)</Text>
              <View className="justify-center">
                <Field value={recipient} onChangeText={setRecipient} autoCapitalize="none" placeholder="e.g. amaka@gbam.sol" className="min-h-12 rounded-2xl border border-border bg-canvas px-4 pr-10 text-base text-ink" />
                <View className="absolute right-4"><Search color={palette.ash} size={16} /></View>
              </View>
            </View>
          ) : null}

          {mode === "bank" ? (
            <View className="gap-3">
              <View>
                <Text className="mb-1.5 text-sm text-ash-gray">Nigerian bank</Text>
                <Pressable onPress={() => setBankOpen((open) => !open)} className="min-h-[46px] flex-row items-center justify-between rounded-2xl border border-border bg-canvas px-4">
                  <Text className="text-sm text-ink">{bankName}</Text>
                  <Text className="text-xs text-ash-gray">▾</Text>
                </Pressable>
                {bankOpen ? (
                  <View className="mt-2 overflow-hidden rounded-lg border border-border bg-surface">
                    {BANKS.map((bank) => (
                      <Pressable key={bank} onPress={() => { setBankName(bank); setBankOpen(false); }} className="min-h-11 justify-center px-4">
                        <Text className={`text-sm ${bankName === bank ? "font-medium text-ink" : "text-ash-gray"}`}>{bank}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
              <View>
                <Text className="mb-1 text-xs text-ash-gray">Account number (10 digits)</Text>
                <Field value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" maxLength={10} className="min-h-[44px] rounded-2xl border border-border bg-canvas px-4 font-mono text-sm text-ink" />
              </View>
              <View>
                <Text className="mb-1 text-xs text-ash-gray">Verified account name</Text>
                <Field value={accountName} onChangeText={setAccountName} className="min-h-[44px] rounded-2xl border border-border bg-canvas px-4 text-sm text-ink" />
              </View>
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
              <Field value={crossDest} onChangeText={setCrossDest} autoCapitalize="none" className="min-h-[46px] rounded-2xl border border-border bg-canvas px-4 font-mono text-xs text-ink" />
            </View>
          ) : null}

          <View className="gap-2.5">
            <Text className="text-sm text-ash-gray">Amount (₦)</Text>
            <View className="min-h-[52px] flex-row items-center rounded-2xl border border-border bg-canvas px-4">
              <Text className="mr-2 text-lg text-ash-gray">₦</Text>
              <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" className="flex-1 text-xl text-ink" placeholderTextColor="#8e8e93" />
            </View>
            <View className="flex-row flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <Pressable key={preset} onPress={() => setAmount(String(preset))} className={`min-h-[34px] items-center justify-center rounded-pill px-3 ${Number(amount) === preset ? "bg-ink" : "bg-subtle"}`}>
                  <Text className={`text-xs ${Number(amount) === preset ? "text-canvas" : "text-ash-gray"}`}>₦{preset.toLocaleString("en-NG")}</Text>
                </Pressable>
              ))}
            </View>
            <View className="gap-1.5 rounded-2xl p-4" style={{ backgroundColor: palette.dark ? "rgba(26,26,31,0.7)" : "rgba(239,239,239,0.7)" }}>
              <View className="flex-row items-center justify-between"><Text className="text-xs text-ash-gray">You spend</Text><Text className="text-xs font-medium text-ink">{quoted.toFixed(4)} {asset}</Text></View>
              <View className="flex-row items-start justify-between">
                <Text className="text-xs text-ash-gray" style={{ width: 100 }}>Locked rate vs mid-market</Text>
                <Text className="min-w-0 flex-1 text-right text-xs text-ink">1 {asset} ≈ ₦{(assetRate || 0).toLocaleString("en-NG")} (USD/NGN mid: ₦{(rate?.midRateNgn ?? 0).toLocaleString("en-NG")} · {rate?.bufferPct ?? 0}% spread)</Text>
              </View>
              <View className="flex-row items-start justify-between">
                <View className="flex-row items-start gap-1" style={{ width: 84 }}>
                  <ShieldCheck color="#15846e" size={14} />
                  <Text className="min-w-0 flex-1 text-xs text-ash-gray">Network fee</Text>
                </View>
                <Text className="min-w-0 flex-1 text-right text-xs font-medium text-ash-gray">Gasless. Fees sponsored through Privy</Text>
              </View>
            </View>
          </View>

          {mode !== "bank" ? (
            <View className="gap-1.5">
              <Text className="text-xs text-ash-gray">Message / Note (optional)</Text>
              <Field value={note} onChangeText={setNote} maxLength={80} placeholder="Money moves like messages..." className="min-h-[44px] rounded-2xl border border-border bg-canvas px-4 text-sm text-ink" />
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
  );
}

export default function SendRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipient?: string }>();
  const { openSheet } = useSheets();
  useEffect(() => {
    openSheet("send", { recipient: typeof params.recipient === "string" ? params.recipient : undefined });
    router.replace("/(tabs)");
  }, [openSheet, params.recipient, router]);
  return null;
}
