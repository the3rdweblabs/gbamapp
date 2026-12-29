import { PrivyClient, type User } from "@privy-io/node";
import { readStore } from "@/lib/store";

export interface PrivyLinkedWallet {
  id?: string | null;
  address: string;
  chain_type: "solana";
  wallet_client_type?: string;
}

let client: PrivyClient | null = null;

export function getPrivyClient(): PrivyClient {
  const appId = process.env.PRIVY_APP_ID;
  const appSecret = process.env.PRIVY_APP_SECRET;
  if (!appId || !appSecret) throw new Error("Privy server credentials are not configured.");
  client ??= new PrivyClient({ appId, appSecret });
  return client;
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function readAccessToken(request: Request): string | null {
  const bearer = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (bearer) return bearer;
  // Privy web sessions may also present the access token as a cookie.
  return readCookie(request, "privy-token") || readCookie(request, "privy-id-token");
}

export async function verifyPrivyToken(request: Request): Promise<string | null> {
  const token = readAccessToken(request);
  if (!token) return null;

  try {
    const claims = await getPrivyClient().utils().auth().verifyAccessToken(token);
    return claims.user_id || null;
  } catch {
    return null;
  }
}

export async function getPrivyLinkedWallets(userId: string): Promise<PrivyLinkedWallet[]> {
  const user = await getPrivyUser(userId);
  return user.linked_accounts.filter(
    (account) => account.type === "wallet" && account.chain_type === "solana"
  ) as PrivyLinkedWallet[];
}

export async function getPrivyUser(userId: string): Promise<User> {
  return getPrivyClient().users()._get(userId);
}

export async function getAuthenticatedAccount(request: Request) {
  const userId = await verifyPrivyToken(request);
  if (!userId) return null;
  const store = readStore();
  const account = store.authAccounts?.[userId];
  if (!account || !store.wallets[account.handle]) return null;
  return { userId, ...account };
}
