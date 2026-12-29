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
  return parse(data);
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
  };
}

export type GbamClient = ReturnType<typeof createGbamClient>;
