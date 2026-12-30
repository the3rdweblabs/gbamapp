import type { ReactNode } from "react";

const signedOut = process.env.EXPO_PUBLIC_PREVIEW_SIGNED_OUT === "1";

const user = signedOut
  ? null
  : {
      id: "did:privy:preview",
      linked_accounts: [
        { type: "email", address: "owner@example.com" },
        { type: "wallet", chain_type: "solana", address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF" },
      ],
    };

const wallets = signedOut
  ? []
  : [{ address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF", getProvider: async () => ({}) }];

const privy = {
  isReady: true,
  user,
  logout: async () => undefined,
  getAccessToken: async () => "preview",
};

const embedded = {
  wallets,
  create: async () => undefined,
};

export function PrivyProvider({ children }: { children: ReactNode }) {
  return children;
}

export function usePrivy() {
  return privy;
}

export function useEmbeddedSolanaWallet() {
  return embedded;
}

export function useLinkEmail() {
  return {
    sendCode: async () => undefined,
    linkWithCode: async () => undefined,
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
