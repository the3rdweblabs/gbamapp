import { NextResponse } from "next/server";
import { getAuthenticatedAccount } from "@/lib/privy-server";
import { getSolanaNetworkConfig } from "@/lib/solana-network";

export async function GET(request: Request) {
  if (!(await getAuthenticatedAccount(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const network = getSolanaNetworkConfig().network;
  return NextResponse.json(
    {
      network,
      available: false,
      reason: "The on-chain treasury program is not part of this app. Naira deposits are coming soon.",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
