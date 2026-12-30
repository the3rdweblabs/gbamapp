import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { buildSolanaPayUrl, formatNgn, PUBLIC_CLUSTER_DEFAULTS } from "@gbam/core";
import { Field } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function ReceiveScreen() {
  const router = useRouter();
  const { walletData, session, solanaAddress } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet ?? (solanaAddress ? { address: solanaAddress, handle: "wallet", publicHandle: undefined } : null);
  const [asset, setAsset] = useState<"USDC" | "USDG" | "cNGN">("USDC");
  const [amountNgn, setAmountNgn] = useState("");
  const network = walletData?.network ?? "devnet";
  const mint =
    asset === "USDG"
      ? PUBLIC_CLUSTER_DEFAULTS[network].usdgMint
      : asset === "cNGN"
        ? PUBLIC_CLUSTER_DEFAULTS[network].cngnMint
        : PUBLIC_CLUSTER_DEFAULTS[network].usdcMint;
  const parsed = Number(amountNgn);
  const rate = walletData?.rate;
  const tokenAmount =
    rate && Number.isFinite(parsed) && parsed > 0
      ? Number(
          (
            parsed /
            (asset === "cNGN"
              ? 1
              : asset === "USDG"
                ? rate.usdgRateNgn ?? rate.midRateNgn
                : rate.usdcRateNgn ?? rate.midRateNgn)
          ).toFixed(4)
        )
      : undefined;

  const payUrl = useMemo(() => {
    if (!wallet || !mint) return "";
    return buildSolanaPayUrl({
      recipient: wallet.address,
      mint,
      amount: tokenAmount,
      asset,
      reference: wallet.address,
      label: `gbam! · ${wallet.publicHandle ?? wallet.handle}`,
      message: tokenAmount ? `Pay ${wallet.publicHandle ?? wallet.handle} (${formatNgn(parsed)})` : `Pay ${wallet.publicHandle ?? wallet.handle}`,
    });
  }, [wallet, mint, tokenAmount, asset, parsed]);

  return (
    <View className="flex-1 bg-canvas px-4 pt-14">
      <View className="gap-5 rounded-xl bg-surface p-5">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-xl text-ink">Receive money</Text>
            <Text className="mt-1 text-sm text-ash-gray">Share <Text className="font-medium text-ink">{wallet?.publicHandle ?? wallet?.handle ?? "your wallet"}</Text> or scan Solana Pay QR.</Text>
          </View>
          <View className="flex-row rounded-pill bg-subtle p-1">
            {(["USDC", "USDG", "cNGN"] as const).map((coin) => (
              <Pressable key={coin} onPress={() => setAsset(coin)} className={`min-h-8 rounded-pill px-3 ${asset === coin ? "bg-surface" : ""}`}>
                <Text className={`text-xs font-medium ${asset === coin ? "text-ink" : "text-ash-gray"}`}>{coin}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View className="items-center">
          {payUrl ? <QRCode value={payUrl} size={200} /> : <Text className="text-sm text-ash-gray">Wallet address unavailable.</Text>}
          <Pressable onPress={() => wallet?.address && void Clipboard.setStringAsync(wallet.publicHandle ?? wallet.handle ?? wallet.address)} className="mt-4 min-h-[38px] rounded-pill bg-subtle px-4">
            <Text className="text-sm font-medium text-ink">{wallet?.publicHandle ?? wallet?.handle ?? wallet?.address}</Text>
          </Pressable>
        </View>
        <Text className="text-sm text-ash-gray">Request amount in ₦ (optional)</Text>
        <Field value={amountNgn} onChangeText={setAmountNgn} keyboardType="decimal-pad" placeholder="Enter amount" />
        {payUrl ? (
          <Pressable onPress={() => void Clipboard.setStringAsync(payUrl)} className="min-h-[46px] items-center justify-center rounded-pill bg-subtle">
            <Text className="text-sm font-medium text-ink">Copy Solana Pay link</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => router.back()}><Text className="text-center text-sm text-ash-gray">Back</Text></Pressable>
      </View>
    </View>
  );
}
