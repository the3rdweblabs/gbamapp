import type { StablecoinAsset } from "./types";

export const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
export const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
export const ASSOCIATED_TOKEN_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
export const TOKEN_DECIMALS = 6;

export const SOLANA_USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const SOLANA_USDG_MINT = "2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH";

export function getTokenProgramForAsset(asset: StablecoinAsset): "SPL Token" | "Token-2022" {
  return asset === "USDG" ? "Token-2022" : "SPL Token";
}

export function getTokenProgramIdForAsset(asset: StablecoinAsset): string {
  return asset === "USDG" ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
}
