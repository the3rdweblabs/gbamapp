"use client";

import { apiFetch } from "@/lib/api-fetch";
import { assetToNgn } from "@/lib/rate";
import { applyThemePreference, readThemePreference, resolveDark, type ThemePreference } from "@/lib/theme-preference";
import { GbamLogo } from "./GbamLogo";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CreditCard,
  Eye,
  EyeOff,
  Gift,
  Home,
  MessageCircle,
  Plus,
  QrCode,
  Send,
  Settings,
  Smartphone,
  Sprout,
  X,
} from "lucide-react";
import { formatNgn, getOrderStatusLabel, relativeTime } from "@/lib/formatters";
import type { AgentPass, OrderRecord, PaymentRequest, RateInfo, StablecoinAsset, WalletProfile } from "@/lib/types";
import { AirtimePanel } from "./AirtimePanel";
import { EarnView } from "./EarnView";
import { OrderDetailModal } from "./OrderDetailModal";
import { RampsView } from "./RampsView";
import { ReceivePanel } from "./ReceivePanel";
import { SendPanel } from "./SendPanel";
import { WalletModeModal } from "./WalletModeModal";
import {
  ActivityScreen,
  AddMoneySheet,
  AssistantSheet,
  CardsScreen,
  DepositScreen,
  EarnExtras,
  RewardsScreen,
  ScanSheet,
  SettingsScreen,
  TokenMark,
} from "./app/screens";

type ActiveTab = "home" | "bills" | "cards" | "earn" | "rewards" | "activity" | "settings" | "deposit" | "cashout";

export interface InitialGbamData {
  wallet: WalletProfile;
  rate: RateInfo;
  orders: OrderRecord[];
  agentPasses: AgentPass[];
  paymentRequests: PaymentRequest[];
  network?: "mainnet" | "devnet" | "testnet";
  balanceStatus?: "live" | "stale" | "unavailable";
  balanceError?: string;
  solBalance?: number;
}

export function GbamApp({ initialData, onSignOut }: { initialData: InitialGbamData; onSignOut: () => void }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [activeHandle] = useState<string>(initialData.wallet.handle);
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [hideBalance, setHideBalance] = useState(false);
  const [coinFilter, setCoinFilter] = useState<"ALL" | StablecoinAsset>("ALL");
  const [wallet, setWallet] = useState<WalletProfile>(initialData.wallet);
  const [rate, setRate] = useState<RateInfo>(initialData.rate);
  const [orders, setOrders] = useState<OrderRecord[]>(initialData.orders);
  const [agentPasses, setAgentPasses] = useState<AgentPass[]>(initialData.agentPasses);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>(initialData.paymentRequests);
  const [solanaNetwork, setSolanaNetwork] = useState(initialData.network ?? "devnet");
  const [balanceStatus, setBalanceStatus] = useState<"live" | "stale" | "unavailable">(initialData.balanceStatus ?? "unavailable");
  const [balanceError, setBalanceError] = useState(initialData.balanceError ?? "Balance has not synced with Solana yet.");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [prefillRecipient, setPrefillRecipient] = useState<string | undefined>(undefined);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showHandleModal, setShowHandleModal] = useState(false);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [paystackEnabled, setPaystackEnabled] = useState(false);
  const [handleDraft, setHandleDraft] = useState("");
  const [handleSaving, setHandleSaving] = useState(false);
  const [handleError, setHandleError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    setHydrated(true);
    const stored = readThemePreference();
    setPreference(stored);
    applyThemePreference(stored);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readThemePreference() === "system") applyThemePreference("system");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    void fetch("/api/features", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { paystackDeposit?: boolean }) => setPaystackEnabled(Boolean(data.paystackDeposit)))
      .catch(() => setPaystackEnabled(false));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const payTarget = params.get("pay")?.trim();
    if (payTarget) {
      setPrefillRecipient(payTarget);
      setActiveTab("home");
      setShowSendModal(true);
    }
    const screen = params.get("screen");
    if (screen === "settings" || screen === "rewards" || screen === "cards" || screen === "earn" || screen === "bills" || screen === "activity" || screen === "deposit") {
      setActiveTab(screen);
    }
    if (screen === "dark") {
      setPreference("dark");
      applyThemePreference("dark");
    }
    if (params.get("sheet") === "add") setShowAddMoney(true);
    if (params.get("sheet") === "receive") setShowReceiveModal(true);
    if (params.get("sheet") === "send") setShowSendModal(true);
    if (params.get("sheet") === "assistant") setShowAssistant(true);
    if (params.get("sheet") === "scan") setShowScan(true);
  }, []);

  const loadWalletState = useCallback(async (handle: string): Promise<WalletProfile | null> => {
    setLoadError(null);
    try {
      const res = await apiFetch(`/api/wallet?handle=${encodeURIComponent(handle)}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      });
      if (!res.ok) {
        setLoadError("Could not refresh wallet state.");
        return null;
      }
      const data = await res.json();
      setWallet(data.wallet);
      setSolanaNetwork(data.network ?? "devnet");
      setBalanceStatus(data.balanceStatus ?? "unavailable");
      setBalanceError(data.balanceError ?? "");
      setRate(data.rate);
      setOrders(data.orders);
      setAgentPasses(data.agentPasses ?? []);
      setPaymentRequests(data.paymentRequests ?? []);
      return data.wallet as WalletProfile;
    } catch {
      setLoadError("Network error while syncing wallet.");
      return null;
    }
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    void loadWalletState(activeHandle);
  }, [activeHandle, loadWalletState]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadWalletState(activeHandle);
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [activeHandle, loadWalletState]);

  function notify(message: string) {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 2600);
  }

  function handleOrderMutation(order: OrderRecord | null, updatedWallet?: WalletProfile) {
    if (order) {
      setOrders((prev) => {
        const exists = prev.some((item) => item.id === order.id);
        return exists ? prev.map((item) => (item.id === order.id ? order : item)) : [order, ...prev];
      });
      if (order.status === "success") notify(`${formatNgn(order.amountNgn)} · ${order.counterparty} confirmed`);
      else if (order.status === "refunded") notify(`Refunded ${order.amountUsdc.toFixed(4)} ${order.asset} to wallet`);
    }
    if (updatedWallet) setWallet(updatedWallet);
  }

  async function claimPublicHandle() {
    setHandleSaving(true);
    setHandleError(null);
    try {
      const response = await apiFetch("/api/wallet/handle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: handleDraft }),
      });
      const data = (await response.json()) as { error?: string; wallet?: WalletProfile };
      if (!response.ok || !data.wallet) throw new Error(data.error ?? "Could not claim that handle.");
      setWallet(data.wallet);
      setShowHandleModal(false);
      notify(`Your handle is now ${data.wallet.publicHandle}`);
    } catch (cause) {
      setHandleError(cause instanceof Error ? cause.message : "Could not claim that handle.");
    } finally {
      setHandleSaving(false);
    }
  }

  function setTheme(next: ThemePreference) {
    setPreference(next);
    applyThemePreference(next);
  }

  const usdcBal = wallet.balances.USDC ?? 0;
  const usdgBal = wallet.balances.USDG ?? 0;
  const cngnBal = wallet.balances.cNGN ?? 0;
  const displayedNaira =
    coinFilter === "USDC" ? assetToNgn(usdcBal, rate, "USDC")
      : coinFilter === "USDG" ? assetToNgn(usdgBal, rate, "USDG")
        : coinFilter === "cNGN" ? assetToNgn(cngnBal, rate, "cNGN")
          : assetToNgn(usdcBal, rate, "USDC") + assetToNgn(usdgBal, rate, "USDG") + assetToNgn(cngnBal, rate, "cNGN");
  const handle = wallet.publicHandle ?? wallet.handle;
  const initials = handle.replace("@gbam.sol", "").slice(0, 2).toUpperCase() || "GB";
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);
  const navItems: { id: ActiveTab; label: string; Icon: typeof Home }[] = [
    { id: "home", label: "Home", Icon: Home },
    { id: "bills", label: "Bills", Icon: Smartphone },
    { id: "cards", label: "Cards", Icon: CreditCard },
    { id: "earn", label: "Earn", Icon: Sprout },
    { id: "rewards", label: "Rewards", Icon: Gift },
  ];
  const showNav = activeTab !== "settings" && activeTab !== "activity" && activeTab !== "deposit" && activeTab !== "cashout";

  return (
    <div id="top" className="min-h-screen bg-canvas pb-36 text-ink">
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[760px] items-center justify-between gap-3 px-4">
          <button type="button" onClick={() => setActiveTab("home")} className="shrink-0" aria-label="gbam home">
            <GbamLogo size={26} />
          </button>
          <button type="button" onClick={() => setShowReceiveModal(true)} className="flex min-w-0 items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 shadow-[var(--gbam-shadow-card)]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-electric-iris text-xs font-semibold text-white">{initials}</span>
            <span className="max-w-[72px] truncate text-xs font-medium text-ink">{handle}</span>
            <QrCode className="h-3.5 w-3.5 text-ash-gray" />
          </button>
          <button type="button" onClick={() => setActiveTab("settings")} aria-label="Settings" className="flex h-10 w-10 items-center justify-center rounded-2xl bg-surface text-ink shadow-[var(--gbam-shadow-card)]">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 pt-4">
        {loadError ? (
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <span>{loadError}</span>
            <button type="button" onClick={() => void loadWalletState(activeHandle)} className="font-medium underline">Retry</button>
          </div>
        ) : null}

        {activeTab === "home" ? (
          <div className="space-y-6">
            <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-ash-gray">Naira balance</p>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${balanceStatus === "live" ? "bg-deep-verdant/15 text-deep-verdant" : "bg-saffron-spark/20 text-saffron-text"}`}>
                    {solanaNetwork} · {balanceStatus === "live" ? "live" : balanceStatus === "stale" ? "last synced" : "sync unavailable"}
                  </span>
                  <button type="button" onClick={() => setHideBalance((value) => !value)} aria-label={hideBalance ? "Show balance" : "Hide balance"} className="text-ash-gray">
                    {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-[44px] font-medium leading-none tracking-[-0.04em] text-ink tabular-nums">{hideBalance ? "₦••••••" : formatNgn(displayedNaira)}</p>
              {balanceStatus !== "live" ? <p className="mt-2 text-xs text-saffron-text">{balanceError}</p> : null}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {([
                  ["USDC", usdcBal],
                  ["USDG", usdgBal],
                  ["cNGN", cngnBal],
                ] as const).map(([asset, amount]) => (
                  <button key={asset} type="button" onClick={() => setCoinFilter(coinFilter === asset ? "ALL" : asset)} className={`rounded-2xl px-2 py-3 text-left ${coinFilter === asset ? "bg-electric-iris/10 ring-1 ring-electric-iris" : "bg-canvas"}`}>
                    <TokenMark asset={asset} />
                    <p className="mt-2 text-[11px] text-ash-gray">{asset}</p>
                    <p className="text-sm font-medium tabular-nums text-ink">{hideBalance ? "••••" : amount.toFixed(2)}</p>
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setShowAddMoney(true)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-electric-iris text-sm font-semibold text-white"><Plus className="h-4 w-4" />Add money</button>
                <button type="button" onClick={() => { setPrefillRecipient(undefined); setShowSendModal(true); }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-canvas"><Send className="h-4 w-4" />Send</button>
              </div>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setShowReceiveModal(true)} className="min-h-11 flex-1 rounded-full bg-subtle text-sm font-medium text-ink">Receive</button>
                <button type="button" onClick={() => setActiveTab("cashout")} className="min-h-11 flex-1 rounded-full bg-subtle text-sm font-medium text-ink">Cash out</button>
              </div>
              <p className="mt-3 text-xs text-ash-gray">1 USD = ₦{rate.midRateNgn.toLocaleString("en-NG")} · Gasless sends, fees sponsored through Privy</p>
            </section>

            <button type="button" onClick={() => setActiveTab("bills")} className="w-full rounded-[28px] bg-gradient-to-br from-electric-iris to-[#5b2fd6] p-5 text-left text-white shadow-[var(--gbam-shadow-float)]">
              <p className="text-xs font-medium text-white/80">gbam! promo</p>
              <p className="mt-2 text-xl font-medium">Pay bills and send naira from one wallet</p>
              <p className="mt-1 text-sm text-white/80">Airtime, data, and transfers stay in naira. Bills are coming soon.</p>
            </button>

            <button type="button" onClick={() => setShowAssistant(true)} className="flex w-full items-center gap-3 rounded-[24px] bg-surface px-4 py-4 text-left shadow-[var(--gbam-shadow-card)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-electric-iris/10 text-electric-iris"><MessageCircle className="h-4 w-4" /></span>
              <span>
                <span className="block text-sm font-medium text-ink">Ask Gbam</span>
                <span className="text-xs text-ash-gray">Balance, activity, card, or cash out</span>
              </span>
            </button>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-medium text-ink">Activity</h2>
                <button type="button" onClick={() => setActiveTab("activity")} className="text-xs font-medium text-electric-iris">View all</button>
              </div>
              <div className="overflow-hidden rounded-[28px] bg-surface shadow-[var(--gbam-shadow-card)]">
                {recentOrders.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-medium text-ink">No activity yet</p>
                    <p className="mt-1 text-xs text-ash-gray">Add money to get started. Your sends and receives will land here.</p>
                  </div>
                ) : recentOrders.map((order) => {
                  const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
                  return (
                    <button key={order.id} type="button" onClick={() => setSelectedOrder(order)} className="flex min-h-[68px] w-full items-center justify-between gap-3 border-b border-border/70 px-4 py-3 text-left last:border-0">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">{order.counterparty}</span>
                        <span className="mt-0.5 block truncate text-xs text-ash-gray">{getOrderStatusLabel(order.type, order.status)} · {hydrated ? relativeTime(order.createdAt) : "Recent"}</span>
                      </span>
                      <span className={`shrink-0 text-sm font-medium tabular-nums ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        {activeTab === "activity" ? <ActivityScreen orders={orders} onOpen={setSelectedOrder} onBack={() => setActiveTab("home")} /> : null}
        {activeTab === "deposit" ? <DepositScreen wallet={wallet} onBack={() => setActiveTab("home")} onShowQr={() => setShowReceiveModal(true)} /> : null}
        {activeTab === "cashout" ? (
          <div className="space-y-4">
            <button type="button" onClick={() => setActiveTab("home")} className="text-sm text-ash-gray">Back to home</button>
            <RampsView wallet={wallet} rate={rate} onShowQr={() => setShowReceiveModal(true)} onOpenWalletModal={() => setShowWalletModal(true)} onComplete={handleOrderMutation} />
          </div>
        ) : null}
        {activeTab === "bills" ? (
          <div className="mx-auto max-w-[540px] space-y-4">
            <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">Bills</h1>
            <p className="text-sm text-ash-gray">Pay airtime, data, and bills from your naira balance.</p>
            <AirtimePanel wallet={wallet} rate={rate} onOrderUpdated={handleOrderMutation} />
          </div>
        ) : null}
        {activeTab === "cards" ? <CardsScreen /> : null}
        {activeTab === "earn" ? (
          <div className="space-y-5">
            <div className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
              <div className="flex items-center justify-between">
                <p className="text-sm text-ash-gray">Earn balance</p>
                <button type="button" onClick={() => setHideBalance((value) => !value)} aria-label={hideBalance ? "Show earn balance" : "Hide earn balance"}>{hideBalance ? <EyeOff className="h-4 w-4 text-ash-gray" /> : <Eye className="h-4 w-4 text-ash-gray" />}</button>
              </div>
              <p className="mt-2 text-4xl font-medium tracking-[-0.04em] text-ink">{hideBalance ? "₦••••••" : formatNgn(assetToNgn(usdcBal, rate, "USDC") + assetToNgn(usdgBal, rate, "USDG"))}</p>
              <span className="mt-3 inline-flex rounded-full bg-deep-verdant/15 px-3 py-1 text-xs font-medium text-deep-verdant">{wallet.yieldApyPct.toFixed(1)}% APY estimate</span>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setShowAddMoney(true)} className="min-h-12 rounded-full bg-electric-iris text-sm font-semibold text-white">Earn more</button>
                <button type="button" onClick={() => setActiveTab("home")} className="min-h-12 rounded-full bg-subtle text-sm font-medium text-ink">Move to balance</button>
              </div>
              <p className="mt-3 text-xs text-ash-gray">Yield figures are estimates until a live earn backend exists. Move to balance returns you home; funds stay spendable.</p>
            </div>
            <EarnExtras apy={wallet.yieldApyPct} hidden={hideBalance} />
            <EarnView wallet={wallet} rate={rate} agentPasses={agentPasses} paymentRequests={paymentRequests} onWalletUpdated={handleOrderMutation} onAgentPassesChanged={setAgentPasses} onRequestsChanged={setPaymentRequests} />
          </div>
        ) : null}
        {activeTab === "rewards" ? <RewardsScreen handle={handle} /> : null}
        {activeTab === "settings" ? (
          <SettingsScreen
            wallet={wallet}
            preference={preference}
            onPreference={setTheme}
            onSignOut={onSignOut}
            onHandle={() => { setHandleDraft(""); setHandleError(null); setShowHandleModal(true); }}
            onWallet={() => setShowWalletModal(true)}
            onRequests={() => setActiveTab("earn")}
          />
        ) : null}
      </main>

      {showNav ? (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-[520px] items-center gap-2">
            <nav aria-label="Primary" className="flex min-h-16 flex-1 items-center justify-between rounded-full bg-surface px-2 shadow-[var(--gbam-shadow-float)]">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button key={id} type="button" onClick={() => setActiveTab(id)} className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full ${active ? "text-electric-iris" : "text-ash-gray"}`}>
                    <Icon className="h-4 w-4" />
                    <span className="text-[10px] font-medium">{label}</span>
                  </button>
                );
              })}
            </nav>
            <button type="button" onClick={() => setShowScan(true)} aria-label="Scan to pay" className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-electric-iris text-white shadow-[var(--gbam-shadow-float)]">
              <QrCode className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}

      {showAddMoney ? (
        <AddMoneySheet
          paystackEnabled={paystackEnabled}
          onClose={() => setShowAddMoney(false)}
          onDeposit={() => { setShowAddMoney(false); setActiveTab("deposit"); }}
          onBank={() => { setShowAddMoney(false); setActiveTab("cashout"); }}
        />
      ) : null}
      {showAssistant ? (
        <AssistantSheet
          context={`Handle ${handle}. Naira balance ${formatNgn(displayedNaira)}. USDC ${usdcBal}, USDG ${usdgBal}, cNGN ${cngnBal}. Recent activity count ${orders.length}.`}
          onClose={() => setShowAssistant(false)}
          onQuick={(kind) => {
            setShowAssistant(false);
            if (kind === "activity") setActiveTab("activity");
            if (kind === "card") setActiveTab("cards");
            if (kind === "cashout") setActiveTab("cashout");
          }}
        />
      ) : null}
      {showScan ? <ScanSheet onClose={() => setShowScan(false)} onRecipient={(value) => { setShowScan(false); setPrefillRecipient(value.replace(/^solana:/, "").split("?")[0]); setShowSendModal(true); }} /> : null}

      {showSendModal ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto">
            <button type="button" onClick={() => setShowSendModal(false)} aria-label="Close send dialog" className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-subtle text-ink"><X className="h-4 w-4" /></button>
            <SendPanel wallet={wallet} rate={rate} network={solanaNetwork} onRefreshWallet={loadWalletState} initialRecipient={prefillRecipient} onSuccess={(order, updated) => handleOrderMutation(order, updated)} />
          </div>
        </div>
      ) : null}

      {showReceiveModal ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto">
            <button type="button" onClick={() => setShowReceiveModal(false)} aria-label="Close receive dialog" className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-subtle text-ink"><X className="h-4 w-4" /></button>
            <ReceivePanel wallet={wallet} rate={rate} />
          </div>
        </div>
      ) : null}

      {showWalletModal ? <WalletModeModal wallet={wallet} onClose={() => setShowWalletModal(false)} onWalletUpdated={(updated) => { setWallet(updated); notify(`Linked ${updated.snsSubdomain}`); }} /> : null}

      {showHandleModal ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center" role="dialog" aria-modal="true">
          <section className="w-full max-w-md rounded-[28px] bg-surface p-6 shadow-[var(--gbam-shadow-float)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-electric-iris">Payment handle</p>
                <h2 className="mt-2 text-2xl font-medium text-ink">{wallet.publicHandleChangeUsed ? "Your gbam! handle" : "Claim your custom handle"}</h2>
              </div>
              <button type="button" onClick={() => setShowHandleModal(false)} aria-label="Close handle dialog" className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle"><X className="h-4 w-4" /></button>
            </div>
            {wallet.publicHandleChangeUsed ? (
              <p className="mt-4 break-all text-sm leading-6 text-ash-gray">Your public payment handle is <span className="font-medium text-ink">{handle}</span>. Handles are fixed after they are claimed.</p>
            ) : (
              <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); void claimPublicHandle(); }}>
                <p className="text-sm leading-6 text-ash-gray">Your generated handle is {handle}. You can claim one custom handle now; it cannot be changed afterward.</p>
                <div className="flex min-w-0 items-center rounded-xl border border-border bg-canvas focus-within:border-electric-iris">
                  <input autoFocus value={handleDraft} onChange={(event) => setHandleDraft(event.target.value)} placeholder="yourname" maxLength={20} autoComplete="off" className="min-h-12 min-w-0 flex-1 bg-transparent px-4 text-sm text-ink outline-none" />
                  <span className="shrink-0 pr-4 text-sm text-ash-gray">@gbam.sol</span>
                </div>
                {handleError ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{handleError}</p> : null}
                <button type="submit" disabled={handleSaving || !handleDraft.trim()} className="min-h-12 w-full rounded-full bg-electric-iris px-5 text-sm font-semibold text-white disabled:opacity-50">{handleSaving ? "Claiming handle…" : "Claim handle"}</button>
              </form>
            )}
          </section>
        </div>
      ) : null}

      {selectedOrder ? <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onRefunded={handleOrderMutation} /> : null}
      {toastMsg ? <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-xs font-medium text-canvas shadow-lg">{toastMsg}</div> : null}
      <span className="hidden">{resolveDark(preference) ? "dark" : "light"}{activeHandle}</span>
    </div>
  );
}
