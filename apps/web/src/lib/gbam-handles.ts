import { isGbamHandleAvailable, normalizeGbamHandle } from "@gbam/core";
import type { SnsResolution } from "@/lib/types";
import { readStore } from "@/lib/store";

export { isGbamHandleAvailable, normalizeGbamHandle };

export async function resolveGbamHandleOrSns(input: string): Promise<SnsResolution | null> {
  const handle = normalizeGbamHandle(input);
  if (handle) {
    const store = readStore();
    const wallet = Object.values(store.wallets).find((profile) =>
      [profile.publicHandle, profile.handle].some((candidate) => candidate?.toLowerCase() === handle)
    );
    if (wallet) {
      return {
        domain: handle,
        subdomain: handle.slice(0, -"@gbam.sol".length),
        address: wallet.address,
        ownerLabel: wallet.displayName || handle,
        preferredAsset: "USDC",
        verified: true,
        source: "directory",
      };
    }
    return null;
  }

  const { resolveSnsOrAddress } = await import("@/lib/solana");
  return resolveSnsOrAddress(input);
}
