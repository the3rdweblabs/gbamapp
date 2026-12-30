import fs from "fs";
import os from "os";
import path from "path";
import type { StablecoinAsset, StoreSnapshot, WalletProfile } from "./types";

function resolveDataDir(): string {
  const configured = process.env.GBAM_DATA_DIR?.trim();
  if (configured) return path.resolve(configured);
  // Vercel can write only under the temp directory. This store is temporary until Postgres.
  if (process.env.VERCEL) return path.resolve(os.tmpdir(), "gbam");
  return path.resolve(path.join(process.cwd(), ".data"));
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.resolve(DATA_DIR, "gbam-store-v2.json");

function ensureStorePathSafe(): string {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error("Invalid store path");
  }
  return STORE_PATH;
}

function ensureStoreDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createInitialSnapshot(): StoreSnapshot {
  return { wallets: {}, orders: [], agentPasses: [], paymentRequests: [], authAccounts: {}, onchainCursors: {} };
}

export function readStore(): StoreSnapshot {
  const filePath = ensureStorePathSafe();
  if (!fs.existsSync(filePath)) {
    return createInitialSnapshot();
  }
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw) as StoreSnapshot;
    if (
      !parsed ||
      !parsed.wallets ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.agentPasses) ||
      !Array.isArray(parsed.paymentRequests)
    ) {
      throw new Error("Invalid store shape");
    }
    parsed.authAccounts ??= {};
    parsed.onchainCursors ??= {};
    const demoWallets = new Map([
      ["tunde@gbam.sol", "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin"],
      ["ada@gbam.sol", "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    ]);
    const linkedHandles = new Set(Object.values(parsed.authAccounts).map((account) => account.handle));
    const originalCounts = {
      orders: parsed.orders.length,
      agentPasses: parsed.agentPasses.length,
      paymentRequests: parsed.paymentRequests.length,
      wallets: Object.keys(parsed.wallets).length,
    };
    parsed.orders = parsed.orders.filter((order) => !order.id.startsWith("ord_seed_"));
    parsed.agentPasses = parsed.agentPasses.filter((pass) => pass.id !== "agp_01");
    parsed.paymentRequests = parsed.paymentRequests.filter((item) => item.id !== "req_01");
    for (const [handle, address] of demoWallets) {
      if (parsed.wallets[handle]?.address === address && !linkedHandles.has(handle)) {
        delete parsed.wallets[handle];
      }
    }
    if (
      parsed.orders.length !== originalCounts.orders ||
      parsed.agentPasses.length !== originalCounts.agentPasses ||
      parsed.paymentRequests.length !== originalCounts.paymentRequests ||
      Object.keys(parsed.wallets).length !== originalCounts.wallets
    ) {
      try {
        writeStore(parsed);
      } catch {
        // Read-only hosts can still serve the cleaned snapshot.
      }
    }
    return parsed;
  } catch {
    return createInitialSnapshot();
  }
}

export function writeStore(snapshot: StoreSnapshot): void {
  const filePath = ensureStorePathSafe();
  try {
    ensureStoreDir();
    const tempPath = `${filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(snapshot, null, 2), "utf-8");
    fs.renameSync(tempPath, filePath);
  } catch {
    throw new Error("Could not save wallet data.");
  }
}

export function getTotalStablecoinBalance(wallet: WalletProfile, filterAsset?: StablecoinAsset): number {
  if (filterAsset) {
    return Number((wallet.balances[filterAsset] ?? 0).toFixed(4));
  }
  return Number(((wallet.balances.USDC ?? 0) + (wallet.balances.USDG ?? 0) + (wallet.balances.cNGN ?? 0)).toFixed(4));
}
