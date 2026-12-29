import {
  SOLANA_USDC_MINT,
  SOLANA_USDG_MINT,
  buildSolanaPayUrl as buildCoreSolanaPayUrl,
  getTokenProgramForAsset,
} from "@gbam/core";
import type { StablecoinAsset } from "./types";
import { getSolanaNetworkConfig } from "./solana-network";

export { SOLANA_USDC_MINT, SOLANA_USDG_MINT, getTokenProgramForAsset };

export function getMintForAsset(asset: StablecoinAsset): string {
  const config = getSolanaNetworkConfig();
  const mint = asset === "USDG" ? config.usdgMint : asset === "cNGN" ? config.cngnMint : config.usdcMint;
  if (!mint) throw new Error(`Set SOLANA_${asset === "cNGN" ? "CNGN" : asset}_MINT_${config.network} before creating ${asset} payment links.`);
  return mint;
}

export function buildSolanaPayUrl(params: {
  recipient: string;
  amount?: number;
  asset?: StablecoinAsset;
  reference: string;
  label?: string;
  message?: string;
  memo?: string;
}): string {
  return buildCoreSolanaPayUrl({
    ...params,
    mint: getMintForAsset(params.asset ?? "USDC"),
  });
}
