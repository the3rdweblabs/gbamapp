import { z } from "zod";

export const stablecoinAssetSchema = z.enum(["USDC", "USDG"]);

export const walletBalancesSchema = z.object({
  USDC: z.number(),
  USDG: z.number(),
});

export const walletProfileSchema = z.object({
  handle: z.string(),
  publicHandle: z.string().optional(),
  address: z.string(),
  displayName: z.string(),
  email: z.string(),
  balances: walletBalancesSchema,
});

export const sessionResponseSchema = z.object({
  needsOnboarding: z.boolean().optional(),
  needsWallet: z.boolean().optional(),
  error: z.string().optional(),
  wallet: walletProfileSchema.optional(),
  solBalance: z.number().optional(),
  network: z.enum(["mainnet", "devnet", "testnet"]).optional(),
  balanceStatus: z.enum(["live", "stale", "unavailable"]).optional(),
  balanceError: z.string().optional(),
  linkedWallets: z
    .array(
      z.object({
        address: z.string(),
        chain_type: z.literal("solana"),
        wallet_client_type: z.string().optional(),
      })
    )
    .optional(),
});

export const walletResponseSchema = z.object({
  wallet: walletProfileSchema,
  nairaBalance: z.number().optional(),
  totalStablecoin: z.number().optional(),
  solBalance: z.number().optional(),
  network: z.enum(["mainnet", "devnet", "testnet"]).optional(),
  balanceStatus: z.enum(["live", "stale", "unavailable"]).optional(),
  error: z.string().optional(),
});

export type SessionResponse = z.infer<typeof sessionResponseSchema>;
export type WalletResponse = z.infer<typeof walletResponseSchema>;
