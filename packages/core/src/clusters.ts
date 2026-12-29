import type { SolanaNetwork } from "./types";

export type { SolanaNetwork };

export const PUBLIC_CLUSTER_DEFAULTS: Record<
  SolanaNetwork,
  { rpc: string; usdcMint?: string; usdgMint?: string; cngnMint?: string }
> = {
  mainnet: {
    rpc: "https://api.mainnet.solana.com",
    usdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    usdgMint: "2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH",
    cngnMint: "3jiqwBQVRC5zRwHyqvnkQurebJ5RNxg3F5fXMwaxgkv8",
  },
  devnet: {
    rpc: "https://api.devnet.solana.com",
    usdcMint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
    usdgMint: "4F6PM96JJxngmHnZLBh9n58RH4aTVNWvDs2nuwrT5BP7",
    cngnMint: "HfJWS8vJHvxKn5xW3uLXkTmEy4jny3G45QnS1Eab5sg",
  },
  testnet: { rpc: "https://api.testnet.solana.com" },
};

export function readSolanaNetwork(value: string | undefined): SolanaNetwork {
  const network = value?.trim().toLowerCase();
  if (network === "mainnet" || network === "devnet" || network === "testnet") return network;
  return "devnet";
}
