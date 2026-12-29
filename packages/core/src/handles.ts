import type { WalletProfile } from "./types";

export function normalizeGbamHandle(input: string): string | null {
  const value = input.trim().toLowerCase().replace(/^@/, "");
  const name = value.endsWith("@gbam.sol") ? value.slice(0, -"@gbam.sol".length) : value;
  if (!/^[a-z0-9](?:[a-z0-9_-]{1,18}[a-z0-9])$/.test(name)) return null;
  return `${name}@gbam.sol`;
}

export function isGbamHandleAvailable(
  handle: string,
  wallets: Record<string, WalletProfile>,
  exceptStoreKey?: string
) {
  const normalized = handle.toLowerCase();
  return !Object.entries(wallets).some(
    ([key, wallet]) =>
      key !== exceptStoreKey &&
      [wallet.publicHandle, wallet.handle].some((candidate) => candidate?.toLowerCase() === normalized)
  );
}
