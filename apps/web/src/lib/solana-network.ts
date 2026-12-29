import { PUBLIC_CLUSTER_DEFAULTS, readSolanaNetwork, type SolanaNetwork } from "@gbam/core";

export type { SolanaNetwork } from "@gbam/core";

export const SOLANA_NETWORK = readSolanaNetwork(process.env.SOLANA_NETWORK);

export function getSolanaNetworkConfig() {
  const suffix = SOLANA_NETWORK;
  const settings = PUBLIC_CLUSTER_DEFAULTS[suffix];
  return {
    network: suffix,
    rpcUrl: process.env[`SOLANA_RPC_URL_${suffix}`]?.trim() || settings.rpc,
    usdcMint: process.env[`SOLANA_USDC_MINT_${suffix}`]?.trim() || settings.usdcMint,
    usdgMint: process.env[`SOLANA_USDG_MINT_${suffix}`]?.trim() || settings.usdgMint,
  };
}

export function getPublicNetwork(): SolanaNetwork {
  return SOLANA_NETWORK;
}
