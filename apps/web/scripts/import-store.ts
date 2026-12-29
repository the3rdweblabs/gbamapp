/**
 * Import an old Gbam JSON store into this app's local store.
 *
 * Usage:
 *   pnpm import:store -- /path/to/gbam-store-v2.json
 *   GBAM_DATA_DIR=/var/data pnpm import:store -- ./old-store.json
 *
 * The destination defaults to apps/web/.data/gbam-store-v2.json, or
 * $GBAM_DATA_DIR/gbam-store-v2.json when that variable is set.
 * Existing destination records are kept; imported wallets, handles, orders,
 * and auth mappings are merged in. Matching wallet addresses keep the
 * destination handle mapping so a live account is not overwritten.
 */
import fs from "node:fs";
import path from "node:path";
import type { StoreSnapshot } from "../src/lib/types";

function usage(): never {
  console.error("Usage: pnpm import:store -- /path/to/gbam-store-v2.json");
  process.exit(1);
}

function readJson(filePath: string): StoreSnapshot {
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8")) as StoreSnapshot;
  if (!parsed || typeof parsed !== "object" || !parsed.wallets || !Array.isArray(parsed.orders)) {
    throw new Error(`${filePath} is not a Gbam store snapshot.`);
  }
  parsed.agentPasses ??= [];
  parsed.paymentRequests ??= [];
  parsed.authAccounts ??= {};
  parsed.onchainCursors ??= {};
  return parsed;
}

function emptyStore(): StoreSnapshot {
  return { wallets: {}, orders: [], agentPasses: [], paymentRequests: [], authAccounts: {}, onchainCursors: {} };
}

const inputPath = process.argv.slice(2).find((arg) => arg !== "--");
if (!inputPath) usage();

const sourcePath = path.resolve(inputPath);
if (!fs.existsSync(sourcePath)) {
  throw new Error(`Store file not found: ${sourcePath}`);
}

const dataDir = path.resolve(process.env.GBAM_DATA_DIR?.trim() || path.join(process.cwd(), ".data"));
const destPath = path.join(dataDir, "gbam-store-v2.json");
fs.mkdirSync(dataDir, { recursive: true });

const incoming = readJson(sourcePath);
const current = fs.existsSync(destPath) ? readJson(destPath) : emptyStore();

const destByAddress = new Map(
  Object.values(current.wallets).map((wallet) => [wallet.address, wallet.handle])
);

let walletsAdded = 0;
for (const [handle, wallet] of Object.entries(incoming.wallets)) {
  const existingHandle = destByAddress.get(wallet.address);
  if (existingHandle) continue;
  if (current.wallets[handle]) continue;
  current.wallets[handle] = wallet;
  destByAddress.set(wallet.address, handle);
  walletsAdded += 1;
}

const orderIds = new Set(current.orders.map((order) => order.id));
let ordersAdded = 0;
for (const order of incoming.orders) {
  if (orderIds.has(order.id)) continue;
  current.orders.push(order);
  orderIds.add(order.id);
  ordersAdded += 1;
}

current.authAccounts ??= {};
let accountsAdded = 0;
for (const [userId, account] of Object.entries(incoming.authAccounts ?? {})) {
  if (current.authAccounts[userId]) continue;
  if (!current.wallets[account.handle]) continue;
  current.authAccounts[userId] = account;
  accountsAdded += 1;
}

const passIds = new Set(current.agentPasses.map((pass) => pass.id));
for (const pass of incoming.agentPasses) {
  if (!passIds.has(pass.id)) current.agentPasses.push(pass);
}

const requestIds = new Set(current.paymentRequests.map((item) => item.id));
for (const item of incoming.paymentRequests) {
  if (!requestIds.has(item.id)) current.paymentRequests.push(item);
}

current.onchainCursors = { ...(incoming.onchainCursors ?? {}), ...(current.onchainCursors ?? {}) };

const tempPath = `${destPath}.tmp`;
fs.writeFileSync(tempPath, JSON.stringify(current, null, 2), "utf-8");
fs.renameSync(tempPath, destPath);

console.log(`Imported store into ${destPath}`);
console.log(`Wallets added: ${walletsAdded}`);
console.log(`Orders added: ${ordersAdded}`);
console.log(`Auth accounts added: ${accountsAdded}`);
console.log("On-chain balances are read from Solana after login; the store only keeps handles and history.");
