export function isPaystackDepositEnabled(): boolean {
  return process.env.PAYSTACK_DEPOSIT_ENABLED?.trim().toLowerCase() === "true";
}

export function isGasSponsorshipEnabled(): boolean {
  const value = (
    process.env.NEXT_PUBLIC_GAS_SPONSORSHIP_ENABLED ??
    process.env.GAS_SPONSORSHIP_ENABLED ??
    "true"
  )
    .trim()
    .toLowerCase();
  return value !== "false" && value !== "0" && value !== "off";
}

export const PAYSTACK_DEPOSIT_COMING_SOON =
  "Naira bank deposits are coming soon. You can still receive USDC or USDG on Solana.";
