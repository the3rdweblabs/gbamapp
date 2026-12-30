import { z } from "zod";

export const stablecoinAssetSchema = z.enum(["USDC", "USDG", "cNGN"]);

export const walletBalancesSchema = z.object({
  USDC: z.number(),
  USDG: z.number(),
  cNGN: z.number().optional(),
});

export const walletProfileSchema = z
  .object({
    handle: z.string(),
    publicHandle: z.string().optional(),
    publicHandleChangeUsed: z.boolean().optional(),
    snsSubdomain: z.string().optional(),
    address: z.string(),
    displayName: z.string(),
    email: z.string(),
    balances: walletBalancesSchema,
    provider: z.string().optional(),
  })
  .passthrough();

export const rateInfoSchema = z
  .object({
    source: z.string(),
    midRateNgn: z.number(),
    bufferPct: z.number(),
    effectiveRateNgn: z.number(),
    updatedAt: z.string(),
    isLiveSource: z.boolean(),
    usdcRateNgn: z.number().optional(),
    usdgRateNgn: z.number().optional(),
  })
  .passthrough();

export const orderRecordSchema = z
  .object({
    id: z.string(),
    type: z.string(),
    status: z.string(),
    accountHandle: z.string(),
    counterparty: z.string(),
    asset: stablecoinAssetSchema,
    amountNgn: z.number(),
    amountUsdc: z.number(),
    createdAt: z.string(),
    routeLabel: z.string().optional(),
    solanaSignature: z.string().optional(),
    feeSponsored: z.boolean().optional(),
    relayer: z.string().optional(),
    note: z.string().optional(),
  })
  .passthrough();

export const sessionResponseSchema = z
  .object({
    needsOnboarding: z.boolean().optional(),
    needsWallet: z.boolean().optional(),
    error: z.string().optional(),
    wallet: walletProfileSchema.optional(),
    rate: rateInfoSchema.optional(),
    orders: z.array(orderRecordSchema).optional(),
    solBalance: z.number().nullable().optional(),
    network: z.enum(["mainnet", "devnet", "testnet"]).optional(),
    balanceStatus: z.enum(["live", "stale", "unavailable"]).optional(),
    balanceError: z.string().nullable().optional(),
    nairaBalance: z.number().nullable().optional(),
    linkedWallets: z
      .array(
        z.object({
          address: z.string(),
          chain_type: z.literal("solana"),
          wallet_client_type: z.string().optional(),
        })
      )
      .optional(),
  })
  .passthrough();

export const walletResponseSchema = z
  .object({
    wallet: walletProfileSchema,
    nairaBalance: z.number().nullable().optional(),
    totalStablecoin: z.number().nullable().optional(),
    solBalance: z.number().nullable().optional(),
    network: z.enum(["mainnet", "devnet", "testnet"]).optional(),
    balanceStatus: z.enum(["live", "stale", "unavailable"]).optional(),
    rate: rateInfoSchema.optional(),
    orders: z.array(orderRecordSchema).optional(),
    error: z.string().optional(),
  })
  .passthrough();

export type SessionResponse = z.infer<typeof sessionResponseSchema>;
export type WalletResponse = z.infer<typeof walletResponseSchema>;
export type OrderRecordDto = z.infer<typeof orderRecordSchema>;
