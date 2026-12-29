export function isPaystackDepositEnabled(): boolean {
  return process.env.PAYSTACK_DEPOSIT_ENABLED?.trim().toLowerCase() === "true";
}

export const PAYSTACK_DEPOSIT_COMING_SOON =
  "Naira bank deposits are coming soon. You can still receive USDC or USDG on Solana.";
