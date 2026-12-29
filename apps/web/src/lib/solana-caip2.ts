import type { SolanaNetwork } from "@/lib/types";

export function solanaCaip2(network: SolanaNetwork): string {
  if (network === "mainnet") return "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";
  if (network === "devnet") return "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1";
  throw new Error("Privy gas sponsorship is available on Solana Devnet and Solana mainnet.");
}
