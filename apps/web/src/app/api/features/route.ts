import { NextResponse } from "next/server";
import { isGasSponsorshipEnabled, isPaystackDepositEnabled } from "@/lib/features";

export async function GET() {
  return NextResponse.json(
    {
      paystackDeposit: isPaystackDepositEnabled(),
      gasSponsorship: isGasSponsorshipEnabled(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
