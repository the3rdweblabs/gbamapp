import { NextResponse } from "next/server";
import { isPaystackDepositEnabled } from "@/lib/features";

export async function GET() {
  return NextResponse.json(
    { paystackDeposit: isPaystackDepositEnabled() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
