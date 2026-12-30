import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useEmbeddedSolanaWallet, usePrivy } from "@privy-io/expo";
import { createGbamClient, type GbamClient } from "@gbam/client";
import type { SessionResponse, WalletResponse } from "@gbam/core";
import { API_URL, API_URL_CONFIGURED } from "@/lib/env";
import { friendlyError } from "@/lib/errors";
import { solanaAddressFromUser } from "@/lib/wallet-address";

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

  const solanaAddress =
    solanaWallet.wallets?.[0]?.address ??
    solanaAddressFromUser(user) ??
    session?.wallet?.address ??
    session?.linkedWallets?.[0]?.address ??
    null;

  const refresh = useCallback(async () => {
    if (!user) {
      setSession(null);
      setWalletData(null);
      return;
    }
    if (process.env.EXPO_PUBLIC_SCREENSHOT_PREVIEW === "1") {
      const wallet = {
        handle: "iamsamclak@gbam.sol",
        publicHandle: "iamsamclak@gbam.sol",
        publicHandleChangeUsed: true,
        snsSubdomain: "iamsamclak.gbam.sol",
        address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF",
        displayName: "iamsamclak",
        email: "owner@example.com",
        balances: { USDC: 0, USDG: 0, cNGN: 0 },
        yieldApyPct: 4.2,
        provider: "Google (Privy Embedded)",
      };
      const rate = {
        source: "preview",
        midRateNgn: 1600,
        bufferPct: 1,
        effectiveRateNgn: 1584,
        updatedAt: new Date().toISOString(),
        isLiveSource: true,
      };
      setSession({ needsOnboarding: process.env.EXPO_PUBLIC_PREVIEW_ONBOARDING === "1", wallet, rate, orders: [], solBalance: 0.179, network: "devnet", balanceStatus: "live", nairaBalance: 0, agentPasses: [], paymentRequests: [] } as SessionResponse);
      setWalletData({ wallet, rate, orders: [], solBalance: 0.179, network: "devnet", balanceStatus: "live", nairaBalance: 0, agentPasses: [], paymentRequests: [] } as WalletResponse);
      setLoading(false);
      return;
    }
    if (!API_URL_CONFIGURED) {
      setError("This build is not configured. Set the Gbam API URL and rebuild.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const nextSession = await client.getSession();
      setSession(nextSession);
      if (!nextSession.needsOnboarding && !nextSession.needsWallet) {
        setWalletData(await client.getWallet());
      } else if (nextSession.wallet) {
        setWalletData({
          wallet: nextSession.wallet,
          nairaBalance: nextSession.nairaBalance,
          solBalance: nextSession.solBalance,
          network: nextSession.network,
          balanceStatus: nextSession.balanceStatus,
          rate: nextSession.rate,
          orders: nextSession.orders,
        });
      } else {
        setWalletData(null);
      }
    } catch (cause) {
      setError(friendlyError(cause, "Could not load your wallet. Try again."));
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
