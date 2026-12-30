"use client";

import { useEffect } from "react";
import { GbamApp } from "@/components/GbamApp";
import { GbamLogo } from "@/components/GbamLogo";
import type { RateInfo, WalletProfile } from "@/lib/types";

const wallet: WalletProfile = {
  handle: "iamsamclak@gbam.sol",
  publicHandle: "iamsamclak@gbam.sol",
  publicHandleChangeUsed: true,
  snsSubdomain: "iamsamclak.gbam.sol",
  displayName: "iamsamclak",
  email: "owner@example.com",
  address: "BaPP4FmY5WDcCoQmyZMPvUQHrx4RreNUrwvv3MPR1iyF",
  role: "consumer",
  signingMode: "embedded-google",
  balances: { USDC: 0, USDG: 0, cNGN: 0 },
  usdgAtaInitialized: true,
  merchantCommissionUsdc: 0,
  yieldApyPct: 4.2,
  provider: "Google (Privy Embedded)",
};

const rate: RateInfo = {
  source: "preview",
  midRateNgn: 1600,
  bufferPct: 1,
  effectiveRateNgn: 1584,
  updatedAt: new Date().toISOString(),
  isLiveSource: true,
  usdcRateNgn: 1600,
  usdgRateNgn: 1600,
};

export function ScreenshotPreview() {
  useEffect(() => {
    const original = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.includes("/api/wallet")) {
        return Response.json({
          wallet,
          rate,
          orders: [],
          agentPasses: [],
          paymentRequests: [],
          network: "devnet",
          balanceStatus: "live",
          solBalance: 0.179,
          nairaBalance: 0,
        });
      }
      return original(input, init);
    };
    return () => {
      window.fetch = original;
    };
  }, []);
  const onboarding = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("screen") === "onboarding";
  if (onboarding) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12 text-ink">
        <section className="w-full max-w-lg rounded-3xl border border-border bg-surface p-7 shadow-sm sm:p-9">
          <div className="flex items-center justify-between">
            <GbamLogo size={28} />
            <button type="button" className="text-sm text-ash-gray">Sign out</button>
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-wide text-electric-iris">Account setup</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">Make this wallet yours</h1>
          <p className="mt-2 text-sm leading-6 text-ash-gray">Choose your gbam! payment handle. If you skip, we will create one for you and you can claim a custom handle once later from the account menu.</p>
          <div className="mt-5 rounded-2xl bg-subtle p-4 text-xs text-ash-gray">
            Privy Solana wallet
            <span className="mt-1 block break-all font-mono text-ink">{wallet.address}</span>
          </div>
          <label className="mt-5 block text-sm font-medium">Your gbam! handle <span className="font-normal text-ash-gray">(optional)</span></label>
          <div className="mt-3 flex min-w-0 items-center rounded-xl border border-border bg-canvas">
            <input placeholder="yourname" className="min-h-12 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none" />
            <span className="shrink-0 pr-4 text-sm text-ash-gray">@gbam.sol</span>
          </div>
          <p className="mt-3 text-xs leading-5 text-ash-gray">Use 3-20 letters, numbers, hyphens, or underscores. This is your gbam! alias, not a paid or registered SNS name.</p>
          <button type="button" className="mt-3 min-h-12 w-full rounded-full bg-electric-iris px-5 text-sm font-semibold text-white">Continue with a generated handle</button>
        </section>
      </main>
    );
  }

  return (
    <GbamApp
      initialData={{
        wallet,
        rate,
        orders: [],
        agentPasses: [],
        paymentRequests: [],
        network: "devnet",
        balanceStatus: "live",
        solBalance: 0.179,
      }}
      onSignOut={() => undefined}
    />
  );
}
