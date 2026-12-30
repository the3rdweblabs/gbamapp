import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Share, Text, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { Copy, X } from "lucide-react-native";
import QRCode from "react-native-qrcode-svg";
import { buildSolanaPayUrl, formatNgn, PUBLIC_CLUSTER_DEFAULTS, shortAddress } from "@gbam/core";
import { useSheetMaxHeight, useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

export function ReceiveSheet({ onClose }: { onClose: () => void }) {
  const { walletData, session, solanaAddress } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet ?? (solanaAddress ? { address: solanaAddress, handle: "wallet", publicHandle: undefined, snsSubdomain: undefined } : null);
  const palette = usePalette();
  const maxHeight = useSheetMaxHeight();
  const handle = wallet?.publicHandle ?? wallet?.handle ?? "your wallet";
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
  const rate = walletData?.rate ?? session?.rate;
  const tokenAmount =
    rate && Number.isFinite(parsed) && parsed > 0
      ? Number((parsed / (asset === "cNGN" ? 1 : asset === "USDG" ? rate.usdgRateNgn ?? rate.midRateNgn : rate.usdcRateNgn ?? rate.midRateNgn)).toFixed(4))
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
      <View className="rounded-[24px] bg-surface" style={{ maxHeight, overflow: "visible", shadowColor: "#000", shadowOpacity: 0.045, shadowRadius: 16, shadowOffset: { width: 0, height: 2 } }}>
        <Pressable onPress={onClose} className="absolute right-5 top-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-subtle">
          <X color={palette.ink} size={16} />
        </Pressable>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16, paddingTop: 64 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1" style={{ overflow: "visible" }}>
            <Text className="text-xl text-ink">Receive money</Text>
            <Text className="mt-1 text-sm text-ash-gray">Share</Text>
            <Text className="text-sm font-medium text-ink" style={{ alignSelf: "flex-start", flexShrink: 0 }}>{handle}</Text>
            <Text className="text-sm text-ash-gray">or scan Solana Pay QR.</Text>
          </View>
          <View className="shrink-0 flex-row gap-1 rounded-pill bg-subtle p-1">
            {(["USDC", "USDG", "cNGN"] as const).map((coin) => (
              <Pressable key={coin} onPress={() => setAsset(coin)} className={`min-h-8 items-center justify-center rounded-pill px-3 ${asset === coin ? "bg-surface" : ""}`}>
                <Text className={`text-xs font-medium ${asset === coin ? "text-ink" : "text-ash-gray"}`}>{coin}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View className="mt-6 items-center py-1">
          {payUrl ? (
            <View className="rounded-xl border border-border bg-white p-4">
              <QRCode value={payUrl} size={200} quietZone={8} />
            </View>
          ) : <Text className="text-sm text-ash-gray">Wallet address unavailable.</Text>}
          <Pressable onPress={() => wallet && void Clipboard.setStringAsync(wallet.publicHandle ?? wallet.handle ?? wallet.address)} className="mt-4 min-h-[38px] flex-row items-center gap-2 rounded-pill bg-subtle px-4">
            <Text className="text-sm font-medium text-ink" numberOfLines={1} ellipsizeMode="tail" style={{ maxWidth: 280 }}>{wallet?.publicHandle ?? wallet?.handle ?? wallet?.address}</Text>
            <Copy color={palette.ash} size={14} />
          </Pressable>
          <Text className="mt-1 font-mono text-xs text-ash-gray">SNS {wallet && "snsSubdomain" in wallet ? wallet.snsSubdomain ?? `${wallet.handle}.gbam.sol` : ""} · {wallet?.address ? shortAddress(wallet.address, 5) : ""}</Text>
          {wallet?.address ? <Text className="mt-1 px-2 text-center font-mono text-[11px] text-ash-gray">{wallet.address}</Text> : null}
        </View>
        <Text className="mt-6 text-sm text-ash-gray">Request amount in ₦ (optional)</Text>
        <View className="mt-2 min-h-[46px] flex-row items-center rounded-2xl border border-border bg-canvas px-4">
          <Text className="mr-2 text-base text-ash-gray">₦</Text>
          <TextInput value={amountNgn} onChangeText={setAmountNgn} keyboardType="decimal-pad" placeholder="Enter amount" placeholderTextColor="#8e8e93" className="flex-1 text-base text-ink" />
        </View>
        {tokenAmount !== undefined ? <Text className="mt-2 text-xs text-ash-gray">QR requests {tokenAmount.toFixed(4)} {asset}</Text> : null}
        <View className="mt-6 flex-row gap-2">
          <Pressable onPress={() => wallet?.address && void Clipboard.setStringAsync(wallet.address)} className="min-h-[46px] flex-1 items-center justify-center rounded-pill bg-electric-iris">
            <Text className="text-sm font-medium text-white">Copy</Text>
          </Pressable>
          <Pressable onPress={() => void Share.share({ message: `${handle}\n${payUrl}` })} className="min-h-[46px] flex-1 items-center justify-center rounded-pill bg-subtle">
            <Text className="text-sm font-medium text-ink">Share</Text>
          </Pressable>
        </View>
        </ScrollView>
      </View>
  );
}

export default function ReceiveRoute() {
  const router = useRouter();
  const { openSheet } = useSheets();
  useEffect(() => {
    openSheet("receive");
    router.replace("/(tabs)");
  }, [openSheet, router]);
  return null;
}
