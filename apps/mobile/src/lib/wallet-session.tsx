import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useEmbeddedSolanaWallet, usePrivy } from "@privy-io/expo";
import { createGbamClient, type GbamClient } from "@gbam/client";
import type { SessionResponse, WalletResponse } from "@gbam/core";
import { API_URL, API_URL_CONFIGURED } from "@/lib/env";

type WalletSessionValue = {
  client: GbamClient;
  session: SessionResponse | null;
  walletData: WalletResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  solanaAddress: string | null;
};

const WalletSessionContext = createContext<WalletSessionValue | null>(null);

export function WalletSessionProvider({ children }: { children: ReactNode }) {
  const { user, getAccessToken } = usePrivy();
  const solanaWallet = useEmbeddedSolanaWallet();
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [walletData, setWalletData] = useState<WalletResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const client = useMemo(
    () =>
      createGbamClient({
        baseUrl: API_URL,
        getAccessToken: async () => (await getAccessToken()) ?? null,
      }),
    [getAccessToken]
  );

  const solanaAddress = solanaWallet.wallets?.[0]?.address ?? session?.linkedWallets?.[0]?.address ?? null;

  const refresh = useCallback(async () => {
    if (!user) {
      setSession(null);
      setWalletData(null);
      return;
    }
    if (!API_URL_CONFIGURED) {
      setError("Set EXPO_PUBLIC_API_URL to the web app origin. The app is using the placeholder https://api.example.invalid.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const nextSession = await client.getSession();
      setSession(nextSession);
      if (!nextSession.needsOnboarding && !nextSession.needsWallet) {
        setWalletData(await client.getWallet());
      } else {
        setWalletData(null);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your wallet.");
    } finally {
      setLoading(false);
    }
  }, [client, user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ client, session, walletData, loading, error, refresh, solanaAddress }),
    [client, session, walletData, loading, error, refresh, solanaAddress]
  );

  return <WalletSessionContext.Provider value={value}>{children}</WalletSessionContext.Provider>;
}

export function useWalletSession() {
  const value = useContext(WalletSessionContext);
  if (!value) throw new Error("Wallet session is not available.");
  return value;
}
