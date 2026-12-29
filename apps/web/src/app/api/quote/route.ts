import { NextRequest, NextResponse } from "next/server";
import { getNgnUsdRate, ngnToAsset } from "@/lib/rate";
import {
  buildSolanaPayUrl,
  generatePaymentReference,
} from "@/lib/solana";
import { normalizeGbamHandle, resolveGbamHandleOrSns } from "@/lib/gbam-handles";
import { parseStablecoinAsset } from "@gbam/core";
import type { StablecoinAsset } from "@/lib/types";
import { isGasSponsorshipEnabled } from "@/lib/features";
import { getAuthenticatedAccount } from "@/lib/privy-server";
import { readStore } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const account = await getAuthenticatedAccount(request);
    if (!account) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    const body = (await request.json()) as {
      amountNgn?: number;
      type?: "airtime" | "send" | "crosschain" | "cashout";
      asset?: StablecoinAsset;
      recipient?: string;
      memo?: string;
    };

    const amountNgn = Number(body.amountNgn);
    if (!Number.isFinite(amountNgn) || amountNgn < 50 || amountNgn > 5_000_000) {
      return NextResponse.json(
        { error: "Enter an amount between ₦50 and ₦5,000,000." },
        { status: 400 }
      );
    }

    const type = body.type ?? "airtime";
    const asset: StablecoinAsset = parseStablecoinAsset(body.asset);
    const rate = await getNgnUsdRate();
    if (asset !== "cNGN" && (!rate.isLiveSource || !rate.cryptoUpdatedAt || rate.midRateNgn <= 0)) {
      return NextResponse.json({ error: "Live FX and stablecoin market pricing are unavailable. Try again shortly." }, { status: 503 });
    }
    const amountUsdc = ngnToAsset(amountNgn, rate, asset, true);
    const reference = await generatePaymentReference();

    const storeWallet = readStore().wallets[account.handle];
    if (!storeWallet) {
      return NextResponse.json({ error: "Wallet account not found." }, { status: 404 });
    }
    let recipientAddress = storeWallet.address;
    let recipientLabel = storeWallet.publicHandle ?? storeWallet.handle;
    if (type === "send" && body.recipient) {
      const resolved = await resolveGbamHandleOrSns(body.recipient);
      if (!resolved) {
        return NextResponse.json(
          { error: normalizeGbamHandle(body.recipient)
            ? `No gbam! wallet is linked to ${normalizeGbamHandle(body.recipient)} yet. Ask them to finish setup or use their Solana address.`
            : "Recipient handle or Solana address could not be resolved." },
          { status: 404 }
        );
      }
      recipientAddress = resolved.address;
      recipientLabel = resolved.domain;
    }

    const solanaPayUrl = buildSolanaPayUrl({
      recipient: recipientAddress,
      amount: amountUsdc,
      asset,
      reference,
      label: "gbam!",
      message:
        type === "airtime"
          ? `Airtime ₦${amountNgn.toLocaleString("en-NG")}`
          : `Transfer to ${recipientLabel}`,
      memo: body.memo?.slice(0, 64),
    });

    return NextResponse.json({
      quoteId: `qt_${reference.slice(0, 10)}`,
      amountNgn,
      amountUsdc,
      asset,
      rate,
      feePaidBy: isGasSponsorshipEnabled() ? "privy" : "sender",
      networkFeeAsset: isGasSponsorshipEnabled() ? "sponsored" : "SOL",
      reference,
      recipientAddress,
      recipientLabel,
      solanaPayUrl,
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Invalid quote request." }, { status: 400 });
  }
}
