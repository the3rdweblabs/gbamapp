import type { StablecoinAsset } from "./types";

export function buildSolanaPayUrl(params: {
  recipient: string;
  mint: string;
  amount?: number;
  asset?: StablecoinAsset;
  reference: string;
  label?: string;
  message?: string;
  memo?: string;
}): string {
  const query = new URLSearchParams();
  if (params.amount && params.amount > 0) {
    query.set("amount", params.amount.toFixed(4));
  }
  query.set("spl-token", params.mint);
  query.set("reference", params.reference);
  query.set("label", params.label ?? "gbam!");
  if (params.message) query.set("message", params.message);
  if (params.memo) query.set("memo", params.memo);
  return `solana:${params.recipient}?${query.toString()}`;
}
