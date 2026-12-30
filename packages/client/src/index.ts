import {
  sessionResponseSchema,
  walletResponseSchema,
  type SessionResponse,
  type WalletResponse,
} from "@gbam/core";

export type TokenProvider = () => Promise<string | null>;

export type GbamClientOptions = {
  baseUrl: string;
  getAccessToken: TokenProvider;
};

async function requestJson<T>(
  options: GbamClientOptions,
  path: string,
  init: RequestInit,
  parse: (value: unknown) => T
): Promise<T> {
  const headers = new Headers(init.headers);
  const token = await options.getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${options.baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers,
  });
  const data: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `Request failed with HTTP ${response.status}`;
    throw new Error(message);
  }
  try {
    return parse(data);
  } catch {
    throw new Error("Could not read the wallet response. Try again.");
  }
}

export function createGbamClient(options: GbamClientOptions) {
  return {
    getSession(): Promise<SessionResponse> {
      return requestJson(options, "/api/auth/session", { method: "GET", cache: "no-store" }, (value) =>
        sessionResponseSchema.parse(value)
      );
    },
    createSession(body: { address: string; publicHandle?: string; snsDomain?: string }) {
      return requestJson(options, "/api/auth/session", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value);
    },
    getWallet(): Promise<WalletResponse> {
      return requestJson(options, "/api/wallet", { method: "GET", cache: "no-store" }, (value) =>
        walletResponseSchema.parse(value)
      );
    },
    getFeatures() {
      return requestJson(options, "/api/features", { method: "GET", cache: "no-store" }, (value) =>
        value as { paystackDeposit?: boolean; gasSponsorship?: boolean }
      );
    },
    resolveRecipient(name: string) {
      return requestJson(
        options,
        `/api/sns/resolve?name=${encodeURIComponent(name)}`,
        { method: "GET", cache: "no-store" },
        (value) => value as { address: string; domain: string; error?: string }
      );
    },
    quote(body: { amountNgn: number; type: "send"; asset: "USDC" | "USDG" | "cNGN"; recipient?: string; memo?: string }) {
      return requestJson(options, "/api/quote", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value as { reference: string; amountUsdc: number; error?: string });
    },
    createSend(body: {
      type: "send";
      asset: "USDC" | "USDG" | "cNGN";
      amountNgn: number;
      reference: string;
      recipient: string;
      note?: string;
    }) {
      return requestJson(options, "/api/orders", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value as { order: { id: string } });
    },
    prepareSend(orderId: string) {
      return requestJson(options, `/api/orders/${orderId}/prepare`, { method: "POST" }, (value) =>
        value as { transaction: string; network: string }
      );
    },
    sponsorSend(orderId: string, transaction: string) {
      return requestJson(options, `/api/orders/${orderId}/sponsor`, {
        method: "POST",
        body: JSON.stringify({ transaction }),
      }, (value) => value as { signature: string; feeSponsored?: boolean });
    },
    confirmSend(orderId: string, signature: string) {
      return requestJson(options, `/api/orders/${orderId}/pay`, {
        method: "POST",
        body: JSON.stringify({ signature }),
      }, (value) => value as { order: unknown });
    },
    walletAction(body: Record<string, unknown>) {
      return requestJson(options, "/api/wallet", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value as { error?: string; wallet?: unknown; order?: unknown; agentPasses?: unknown; paymentRequests?: unknown });
    },
    agentAction(body: Record<string, unknown>) {
      return requestJson(options, "/api/agents", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value as { error?: string; agentPasses?: unknown[] });
    },
    createRequest(body: { fromHandle: string; amountNgn: number; asset: "USDC"; note: string }) {
      return requestJson(options, "/api/requests", {
        method: "POST",
        body: JSON.stringify(body),
      }, (value) => value as { error?: string; paymentRequests?: unknown[] });
    },
    claimHandle(handle: string) {
      return requestJson(options, "/api/wallet/handle", {
        method: "PATCH",
        body: JSON.stringify({ handle }),
      }, (value) => value);
    },
  };
}

export type GbamClient = ReturnType<typeof createGbamClient>;
