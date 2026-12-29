import { NextResponse } from "next/server";
import { isPaystackDepositEnabled, PAYSTACK_DEPOSIT_COMING_SOON } from "@/lib/features";

export async function POST() {
  if (!isPaystackDepositEnabled()) {
    return NextResponse.json({ received: true, disabled: true, message: PAYSTACK_DEPOSIT_COMING_SOON });
  }
  return NextResponse.json(
    { error: "Paystack settlement is not available in this release." },
    { status: 503 }
  );
}
