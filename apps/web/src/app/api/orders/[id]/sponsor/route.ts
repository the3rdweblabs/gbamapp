import { Transaction } from "@solana/web3.js";
import { NextRequest, NextResponse } from "next/server";
import { isGasSponsorshipEnabled } from "@/lib/features";
import { getAuthenticatedAccount, getPrivyClient, getPrivyLinkedWallets, readAccessToken } from "@/lib/privy-server";
import { solanaCaip2 } from "@/lib/solana-caip2";
import { getSolanaNetworkConfig } from "@/lib/solana-network";
import { assertNoCloseAccount } from "@/lib/solana-transfer";
import { readStore } from "@/lib/store";

const sponsoredSends = new Map<string, number[]>();
const SPONSOR_WINDOW_MS = 60 * 60 * 1000;
const SPONSOR_LIMIT = 20;

function allowSponsoredSend(handle: string) {
  const now = Date.now();
  const recent = (sponsoredSends.get(handle) ?? []).filter((stamp) => now - stamp < SPONSOR_WINDOW_MS);
  if (recent.length >= SPONSOR_LIMIT) return false;
  recent.push(now);
  sponsoredSends.set(handle, recent);
  return true;
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isGasSponsorshipEnabled()) {
    return NextResponse.json({ error: "Gas sponsorship is turned off." }, { status: 409 });
  }

  const account = await getAuthenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await context.params;
  const store = readStore();
  const order = store.orders.find((item) => item.id === id && item.accountHandle === account.handle);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.type !== "send" || order.status !== "created") {
    return NextResponse.json({ error: "This order cannot be sponsored." }, { status: 400 });
  }

  const wallet = store.wallets[account.handle];
  if (!wallet) return NextResponse.json({ error: "Wallet account not found." }, { status: 404 });
  if (!allowSponsoredSend(account.handle)) {
    return NextResponse.json({ error: "Too many sponsored transfers. Try again later." }, { status: 429 });
  }

  let body: { transaction?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A prepared Solana transaction is required." }, { status: 400 });
  }
  const transactionBase64 = body.transaction?.trim();
  if (!transactionBase64) {
    return NextResponse.json({ error: "A prepared Solana transaction is required." }, { status: 400 });
  }

  try {
    const transaction = Transaction.from(Buffer.from(transactionBase64, "base64"));
    assertNoCloseAccount(transaction);

    const linked = await getPrivyLinkedWallets(account.userId);
    const embedded = linked.find((item) => item.address === wallet.address);
    if (!embedded?.id) {
      return NextResponse.json({ error: "The signed-in Privy wallet id is not available." }, { status: 400 });
    }

    const accessToken = readAccessToken(request);
    if (!accessToken) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const config = getSolanaNetworkConfig();
    const result = await getPrivyClient().wallets().solana().signAndSendTransaction(embedded.id, {
      caip2: solanaCaip2(config.network),
      transaction: transactionBase64,
      sponsor: true,
      authorization_context: { user_jwts: [accessToken] },
    });

    return NextResponse.json(
      { signature: result.hash, feeSponsored: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not sponsor the Solana transfer." },
      { status: 503 }
    );
  }
}
