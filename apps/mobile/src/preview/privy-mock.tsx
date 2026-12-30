import type { ReactNode } from "react";

const signedOut = process.env.EXPO_PUBLIC_PREVIEW_SIGNED_OUT === "1";

const user = signedOut
  ? null
  : {
      id: "did:privy:preview",
      linked_accounts: [{ type: "wallet", chain_type: "solana", address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF" }],
    };

export function PrivyProvider({ children }: { children: ReactNode }) {
  return children;
}

export function usePrivy() {
  return {
    isReady: true,
    user,
    logout: async () => undefined,
    getAccessToken: async () => "preview",
  };
}

export function useEmbeddedSolanaWallet() {
  return {
    wallets: signedOut ? [] : [{ address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF", getProvider: async () => ({}) }],
    create: async () => undefined,
  };
}

export function useLoginWithEmail() {
  return {
    sendCode: async () => undefined,
    loginWithCode: async () => undefined,
  };
}

export function useLoginWithOAuth() {
  return {
    login: async () => undefined,
  };
}
