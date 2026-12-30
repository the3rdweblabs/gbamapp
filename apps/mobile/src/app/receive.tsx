import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { buildSolanaPayUrl, formatNgn, PUBLIC_CLUSTER_DEFAULTS } from "@gbam/core";
import { colors, spacing } from "@gbam/theme";
import { Field, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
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
    <Screen>
      <Title>Receive</Title>
      <Muted>{wallet?.publicHandle ?? wallet?.handle ?? "Your wallet"}</Muted>
      <View style={{ marginTop: spacing.lg, alignItems: "center", gap: spacing.md }}>
        {payUrl ? <QRCode value={payUrl} size={220} /> : <Muted>Wallet address unavailable.</Muted>}
        <Text style={{ color: colors.ink }}>{wallet?.address}</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <PrimaryButton label="USDC" onPress={() => setAsset("USDC")} />
          <PrimaryButton label="USDG" onPress={() => setAsset("USDG")} />
          <PrimaryButton label="cNGN" onPress={() => setAsset("cNGN")} />
        </View>
        <Field value={amountNgn} onChangeText={setAmountNgn} keyboardType="decimal-pad" placeholder="Request amount (₦)" />
        {wallet?.address ? <PrimaryButton label="Copy address" onPress={() => void Clipboard.setStringAsync(wallet.address)} /> : null}
        {payUrl ? <PrimaryButton label="Copy Solana Pay link" onPress={() => void Clipboard.setStringAsync(payUrl)} /> : null}
        <PrimaryButton label="Back" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
