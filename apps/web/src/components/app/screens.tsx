"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  CreditCard,
  Gift,
  QrCode,
  Receipt,
  Search,
  Share2,
  Smartphone,
  Sprout,
  X,
} from "lucide-react";
import { formatNgn, getOrderStatusLabel, relativeTime, shortAddress } from "@/lib/formatters";
import type { OrderRecord, WalletProfile } from "@/lib/types";
import type { ThemePreference } from "@/lib/theme-preference";

export function TokenMark({ asset }: { asset: "USDC" | "USDG" | "cNGN" }) {
  const tone = asset === "cNGN" ? "bg-deep-verdant" : asset === "USDG" ? "bg-saffron-spark" : "bg-electric-iris";
  return <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-semibold text-white ${tone}`}>{asset === "cNGN" ? "₦" : asset.slice(0, 1)}</span>;
}

export function CardsScreen() {
  const [design, setDesign] = useState<"iris" | "saffron" | "ink">("iris");
  const art = design === "saffron" ? "from-[#3a2a08] via-[#7a5410] to-[#ffb829]" : design === "ink" ? "from-[#1a1228] via-[#2c2140] to-[#8052ff]" : "from-[#3b1d8f] via-[#8052ff] to-[#c4b0ff]";
  return (
    <div className="mx-auto max-w-[620px] space-y-5">
      <div>
        <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">Cards</h1>
        <p className="mt-1 text-sm text-ash-gray">A Gbam virtual card preview. Nothing is issued yet.</p>
      </div>
      <section className="rounded-[28px] bg-surface p-6 shadow-[var(--gbam-shadow-card)]">
        <h2 className="text-xl font-medium text-ink">Verify your identity to use a card</h2>
        <p className="mt-2 text-sm leading-6 text-ash-gray">A short ID and selfie check will unlock the card later. It is not available in this preview, and no check is collected now.</p>
        <button type="button" disabled className="mt-5 min-h-12 w-full cursor-not-allowed rounded-full bg-electric-iris px-5 text-sm font-semibold text-white opacity-60">Verify identity, coming soon</button>
      </section>
      <div className={`relative aspect-[1.586] overflow-hidden rounded-[28px] bg-gradient-to-br ${art} p-6 text-white shadow-[var(--gbam-shadow-float)]`}>
        <div className="flex items-start justify-between">
          <img src="/assets/gbam-wordmark-tight-white-nbg.png" alt="gbam!" className="h-7 w-auto" />
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium">Virtual preview</span>
        </div>
        <p className="absolute bottom-6 left-6 text-sm tracking-[0.18em] text-white/90">•••• •••• •••• ••••</p>
      </div>
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm font-medium text-ink">Customize card</p>
        <p className="mt-1 text-xs text-ash-gray">Pick a Gbam design before a card can be issued.</p>
        <div className="mt-3 flex gap-2">
          {(["iris", "saffron", "ink"] as const).map((id) => (
            <button key={id} type="button" onClick={() => setDesign(id)} className={`min-h-10 rounded-full px-4 text-xs font-medium ${design === id ? "bg-electric-iris text-white" : "bg-subtle text-ink"}`}>{id === "iris" ? "Iris" : id === "saffron" ? "Saffron" : "Night"}</button>
          ))}
        </div>
      </section>
      <section className="rounded-[28px] border border-border bg-surface p-5">
        <p className="text-sm font-medium text-ink">Top up to issue</p>
        <p className="mt-1 text-sm leading-6 text-ash-gray">When cards go live, you will add naira first, then the virtual card can be issued. Top-up for cards is not wired yet.</p>
      </section>
    </div>
  );
}

export function RewardsScreen({ handle }: { handle: string }) {
  const code = handle.replace("@gbam.sol", "").slice(0, 10).toUpperCase() || "GBAM";
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  async function share() {
    const text = `Join me on gbam! Use code ${code}.`;
    if (navigator.share) await navigator.share({ text }).catch(() => undefined);
    else await navigator.clipboard.writeText(text);
  }
  return (
    <div className="mx-auto max-w-[620px] space-y-5">
      <div>
        <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">Rewards</h1>
        <p className="mt-1 text-sm text-ash-gray">Preview points for this account. These figures are estimates until rewards go live.</p>
      </div>
      <section className="rounded-[28px] bg-surface p-6 shadow-[var(--gbam-shadow-card)]">
        <div className="flex items-center justify-between">
          <p className="text-sm text-ash-gray">Starter tier</p>
          <Gift className="h-4 w-4 text-electric-iris" />
        </div>
        <p className="mt-3 text-5xl font-medium tracking-[-0.04em] text-ink">120 <span className="text-base text-ash-gray">pts</span></p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-subtle"><div className="h-full w-[24%] rounded-full bg-electric-iris" /></div>
        <div className="mt-2 flex justify-between text-xs text-ash-gray"><span>380 to Market tier</span><span>120 / 500</span></div>
      </section>
      <section className="rounded-[28px] bg-surface p-6 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm text-ash-gray">Your referral code</p>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-canvas px-4 py-3">
          <span className="font-mono text-sm text-ink">{code}</span>
          <button type="button" onClick={() => void copy()} className="inline-flex items-center gap-1 text-xs font-medium text-electric-iris">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy"}</button>
        </div>
        <button type="button" onClick={() => void share()} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-electric-iris text-sm font-semibold text-white"><Share2 className="h-4 w-4" />Share gbam!</button>
      </section>
      <section className="rounded-[28px] bg-surface p-6 text-center shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm font-medium text-ink">No perks to redeem yet</p>
        <p className="mt-1 text-sm text-ash-gray">When rewards go live, perks you can claim will show here.</p>
      </section>
      <section className="rounded-[28px] bg-surface p-6 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm font-medium text-ink">Earning history</p>
        <p className="mt-2 text-sm text-ash-gray">No reward activity yet. Preview points are not spendable.</p>
      </section>
    </div>
  );
}

export function ActivityScreen({
  orders,
  onOpen,
  onBack,
}: {
  orders: OrderRecord[];
  onOpen: (order: OrderRecord) => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "sent" | "received" | "bills" | "earn" | "swap">("all");
  const rows = orders.filter((order) => {
    const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
    const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
    if (filter === "bills") return bill;
    if (filter === "received") return inbound && !bill;
    if (filter === "sent") return !inbound && !bill;
    if (filter === "earn" || filter === "swap") return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      <button type="button" onClick={onBack} className="text-sm text-ash-gray">Back to home</button>
      <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">All activity</h1>
      <div className="flex flex-wrap gap-2">
        {(["all", "sent", "received", "bills", "earn", "swap"] as const).map((id) => (
          <button key={id} type="button" onClick={() => setFilter(id)} className={`min-h-9 rounded-full px-3 text-xs font-medium capitalize ${filter === id ? "bg-electric-iris text-white" : "bg-surface text-ash-gray"}`}>{id}</button>
        ))}
      </div>
      <div className="overflow-hidden rounded-[28px] bg-surface shadow-[var(--gbam-shadow-card)]">
        {rows.length === 0 ? (
          <div className="p-10 text-center">
            <Receipt className="mx-auto h-6 w-6 text-ash-gray" />
            <p className="mt-3 text-sm font-medium text-ink">Nothing in this filter yet</p>
            <p className="mt-1 text-xs text-ash-gray">Sends, receives, and bills will land here.</p>
          </div>
        ) : rows.map((order) => {
          const inbound = order.type === "receive" || order.type === "onramp" || order.status === "refunded";
          const bill = order.type === "airtime" || order.type === "data" || order.type === "electricity";
          return (
            <button key={order.id} type="button" onClick={() => onOpen(order)} className="flex min-h-[72px] w-full items-center justify-between gap-3 border-b border-border/70 px-4 py-3 text-left last:border-0">
              <span className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${inbound ? "bg-deep-verdant/15 text-deep-verdant" : bill ? "bg-saffron-spark/20 text-saffron-text" : "bg-electric-iris/15 text-electric-iris"}`}>
                  {bill ? <Smartphone className="h-4 w-4" /> : inbound ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink">{order.counterparty}</span>
                  <span className="mt-0.5 block truncate text-xs text-ash-gray">{getOrderStatusLabel(order.type, order.status)} · {relativeTime(order.createdAt)}</span>
                </span>
              </span>
              <span className={`shrink-0 text-sm font-medium tabular-nums ${inbound ? "text-deep-verdant" : "text-ink"}`}>{inbound ? "+" : "-"}{formatNgn(order.amountNgn)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SettingsRow({ label, value, onClick }: { label: string; value?: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left">
      <span className="text-sm text-ink">{label}</span>
      <span className="truncate text-sm text-ash-gray">{value}</span>
    </button>
  );
}

const COUNTRIES = ["Nigeria", "Ghana", "Kenya", "South Africa", "United Kingdom", "United States", "Canada"];
const CURRENCIES = [
  { id: "NGN", label: "Nigerian naira", symbol: "₦" },
  { id: "USD", label: "US dollar", symbol: "$" },
  { id: "GHS", label: "Ghanaian cedi", symbol: "GH₵" },
  { id: "KES", label: "Kenyan shilling", symbol: "KSh" },
];

export function SearchSheet({
  title,
  options,
  value,
  onPick,
  onClose,
}: {
  title: string;
  options: Array<{ id: string; label: string }>;
  value: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={onClose} />
      <section className="relative w-full max-w-md rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-float)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle"><X className="h-4 w-4" /></button>
        </div>
        <label className="mt-4 flex min-h-12 items-center gap-2 rounded-2xl border border-border bg-canvas px-3">
          <Search className="h-4 w-4 text-ash-gray" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" />
        </label>
        <div className="mt-3 max-h-72 overflow-y-auto">
          {filtered.map((option) => (
            <button key={option.id} type="button" onClick={() => { onPick(option.id); onClose(); }} className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left text-sm text-ink hover:bg-subtle">
              {option.label}
              {value === option.id ? <Check className="h-4 w-4 text-electric-iris" /> : null}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SettingsScreen({
  wallet,
  preference,
  onPreference,
  onSignOut,
  onHandle,
  onWallet,
  onRequests,
}: {
  wallet: WalletProfile;
  preference: ThemePreference;
  onPreference: (value: ThemePreference) => void;
  onSignOut: () => void;
  onHandle: () => void;
  onWallet: () => void;
  onRequests: () => void;
}) {
  const handle = wallet.publicHandle ?? wallet.handle;
  const initials = handle.slice(0, 2).toUpperCase();
  const [country, setCountry] = useState(() => (typeof window === "undefined" ? "Nigeria" : window.localStorage.getItem("gbam-country") || "Nigeria"));
  const [currency, setCurrency] = useState(() => (typeof window === "undefined" ? "NGN" : window.localStorage.getItem("gbam-currency") || "NGN"));
  const [sheet, setSheet] = useState<"country" | "currency" | "appearance" | null>(null);
  const [pinNote, setPinNote] = useState("App PIN stays on this device.");
  const explorer = `https://explorer.solana.com/address/${wallet.address}?cluster=devnet`;

  return (
    <div className="mx-auto max-w-[620px] space-y-6 pb-8">
      <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">Settings</h1>
      <section className="rounded-[28px] bg-surface p-5 text-center shadow-[var(--gbam-shadow-card)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-electric-iris text-lg font-semibold text-white">{initials}</div>
        <p className="mt-3 text-lg font-medium text-ink">{wallet.displayName || handle}</p>
        <button type="button" onClick={() => void navigator.clipboard.writeText(`https://gbamapp.vercel.app/?pay=${encodeURIComponent(handle)}`)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-subtle px-4 py-2 text-sm font-medium text-ink">{handle}<Share2 className="h-3.5 w-3.5" /></button>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-medium text-ash-gray">Account</p>
        <div className="divide-y divide-border overflow-hidden rounded-[24px] bg-surface">
          <SettingsRow label="Email" value={wallet.email || "Not linked"} />
          <SettingsRow label="Handle" value={handle} onClick={onHandle} />
          <SettingsRow label="Country" value={country} onClick={() => setSheet("country")} />
          <SettingsRow label="Payment requests" value="Open" onClick={onRequests} />
          <SettingsRow label="Wallet address" value={shortAddress(wallet.address, 4)} onClick={() => void navigator.clipboard.writeText(wallet.address)} />
          <SettingsRow label="View on Solana Explorer" value="Open" onClick={() => window.open(explorer, "_blank", "noopener,noreferrer")} />
          <SettingsRow label="Wallet and signing" value="Open" onClick={onWallet} />
        </div>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-medium text-ash-gray">Security</p>
        <div className="divide-y divide-border overflow-hidden rounded-[24px] bg-surface">
          <SettingsRow label="App PIN" value="Set on this device" onClick={() => {
            const next = window.prompt("Choose a 4-digit app PIN for this browser");
            if (next && /^\d{4}$/.test(next)) {
              window.localStorage.setItem("gbam-pin", next);
              setPinNote("App PIN saved on this device.");
            }
          }} />
          <SettingsRow label="Auto-lock" value="Immediately" onClick={() => window.localStorage.setItem("gbam-autolock", "immediately")} />
          <SettingsRow label="Biometrics" value="Required for payments" />
        </div>
        <p className="mt-2 px-1 text-xs text-ash-gray">{pinNote} Device biometrics are a preview until the phone lock is wired.</p>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-medium text-ash-gray">Preferences</p>
        <div className="divide-y divide-border overflow-hidden rounded-[24px] bg-surface">
          <SettingsRow label="Display currency" value={currency} onClick={() => setSheet("currency")} />
          <SettingsRow label="Appearance" value={preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light"} onClick={() => setSheet("appearance")} />
          <SettingsRow label="Currency pockets" value="USDC, USDG, cNGN" />
        </div>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-medium text-ash-gray">Invite</p>
        <div className="overflow-hidden rounded-[24px] bg-surface">
          <SettingsRow label="Share gbam!" value="Copy link" onClick={() => void navigator.clipboard.writeText("https://gbamapp.vercel.app")} />
        </div>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-medium text-ash-gray">Support</p>
        <div className="divide-y divide-border overflow-hidden rounded-[24px] bg-surface">
          <SettingsRow label="Help" value="gbamapp.vercel.app" onClick={() => window.open("https://gbamapp.vercel.app", "_blank", "noopener,noreferrer")} />
          <SettingsRow label="Privacy" value="Read" onClick={() => window.open("https://gbamapp.vercel.app", "_blank", "noopener,noreferrer")} />
          <SettingsRow label="Terms" value="Read" onClick={() => window.open("https://gbamapp.vercel.app", "_blank", "noopener,noreferrer")} />
        </div>
      </section>

      <button type="button" onClick={onSignOut} className="min-h-12 w-full rounded-full bg-surface text-sm font-medium text-ink shadow-[var(--gbam-shadow-card)]">Sign out</button>
      <button type="button" onClick={() => window.alert("Account deletion is not available yet. Sign out if you want to leave this session.")} className="min-h-12 w-full rounded-full text-sm font-medium text-red-700">Delete account</button>
      <p className="text-center text-xs text-ash-gray">gbam! version 0.1.0</p>

      {sheet === "country" ? <SearchSheet title="Country" value={country} options={COUNTRIES.map((item) => ({ id: item, label: item }))} onPick={(id) => { setCountry(id); window.localStorage.setItem("gbam-country", id); }} onClose={() => setSheet(null)} /> : null}
      {sheet === "currency" ? <SearchSheet title="Display currency" value={currency} options={CURRENCIES.map((item) => ({ id: item.id, label: `${item.symbol} ${item.label}` }))} onPick={(id) => { setCurrency(id); window.localStorage.setItem("gbam-currency", id); }} onClose={() => setSheet(null)} /> : null}
      {sheet === "appearance" ? <SearchSheet title="Appearance" value={preference} options={[{ id: "system", label: "System" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }]} onPick={(id) => onPreference(id as ThemePreference)} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

export function DepositScreen({
  wallet,
  onBack,
  onShowQr,
}: {
  wallet: WalletProfile;
  onBack: () => void;
  onShowQr: () => void;
}) {
  const [network, setNetwork] = useState("Solana");
  const [copied, setCopied] = useState(false);
  return (
    <div className="mx-auto max-w-[620px] space-y-5">
      <button type="button" onClick={onBack} className="text-sm text-ash-gray">Back</button>
      <h1 className="text-[30px] font-medium tracking-[-0.03em] text-ink">Deposit</h1>
      <div className="flex gap-2 overflow-x-auto">
        {["Solana", "Base", "Ethereum"].map((item) => (
          <button key={item} type="button" onClick={() => setNetwork(item)} className={`min-h-9 rounded-full px-4 text-xs font-medium ${network === item ? "bg-electric-iris text-white" : "bg-surface text-ash-gray"}`}>{item}</button>
        ))}
      </div>
      <p className="text-sm text-ash-gray">Accepted tokens: USDC, USDG, and cNGN. {network === "Solana" ? "Solana deposits credit this wallet." : `${network} deposits are a preview and are not credited yet.`}</p>
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm text-ash-gray">Your Solana address</p>
        <p className="mt-2 break-all font-mono text-sm text-ink">{wallet.address}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => { void navigator.clipboard.writeText(wallet.address); setCopied(true); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-electric-iris text-sm font-medium text-white"><Copy className="h-4 w-4" />{copied ? "Copied" : "Copy"}</button>
          <button type="button" onClick={onShowQr} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-subtle text-sm font-medium text-ink"><QrCode className="h-4 w-4" />Show QR</button>
        </div>
      </section>
      <section className="rounded-[24px] bg-saffron-spark/15 p-4 text-sm leading-6 text-ink">
        Send only USDC, USDG, or cNGN on the network you selected. Tokens sent on another network cannot be recovered from this preview.
      </section>
      <ul className="space-y-2 text-sm text-ash-gray">
        <li>Minimum: any amount that the network will accept. Very small transfers can be hard to notice.</li>
        <li>Usually under a minute on Solana after the transfer confirms.</li>
        <li>Gbam does not charge a deposit fee. Network costs are paid by the sender. Transfers out stay gasless through Privy.</li>
      </ul>
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm font-medium text-ink">Your deposits</p>
        <p className="mt-2 text-sm text-ash-gray">Nothing yet. Incoming Solana transfers show up in Activity after they confirm.</p>
      </section>
    </div>
  );
}

export function AddMoneySheet({
  paystackEnabled,
  onClose,
  onDeposit,
  onBank,
}: {
  paystackEnabled: boolean;
  onClose: () => void;
  onDeposit: () => void;
  onBank: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" aria-label="Close add money" onClick={onClose} />
      <section className="relative w-full max-w-md rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-float)]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-border" />
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-medium text-ink">Add money</h2>
            <p className="mt-1 text-sm text-ash-gray">It lands in your wallet, shown in naira.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-4 divide-y divide-border overflow-hidden rounded-[22px] bg-canvas">
          <button type="button" onClick={onBank} className="flex w-full items-center justify-between px-4 py-4 text-left">
            <span><span className="block text-sm font-medium text-ink">cNGN or bank</span><span className="text-xs text-ash-gray">{paystackEnabled ? "Pay in naira from a Nigerian bank" : "Coming soon"}</span></span>
            <TokenMark asset="cNGN" />
          </button>
          <button type="button" onClick={onDeposit} className="flex w-full items-center justify-between px-4 py-4 text-left">
            <span><span className="block text-sm font-medium text-ink">Crypto</span><span className="text-xs text-ash-gray">From any wallet or exchange</span></span>
            <span className="flex -space-x-1"><TokenMark asset="USDC" /><TokenMark asset="USDG" /></span>
          </button>
          <button type="button" onClick={onDeposit} className="flex w-full items-center justify-between px-4 py-4 text-left">
            <span><span className="block text-sm font-medium text-ink">Solana wallet</span><span className="text-xs text-ash-gray">Send USDC, USDG, or cNGN to your address</span></span>
            <TokenMark asset="USDC" />
          </button>
        </div>
      </section>
    </div>
  );
}

export function AssistantSheet({
  context,
  onClose,
  onQuick,
}: {
  context: string;
  onClose: () => void;
  onQuick: (kind: "balance" | "activity" | "card" | "cashout") => void;
}) {
  const [consented, setConsented] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("gbam-assistant-ok") === "1");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/assistant").then((res) => res.json()).then((data: { available?: boolean }) => setAvailable(Boolean(data.available))).catch(() => setAvailable(false));
  }, []);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, context }) });
      const data = (await response.json()) as { available?: boolean; reply?: string; error?: string };
      if (data.available === false) setAvailable(false);
      setMessages((current) => [...current, { role: "assistant", text: data.reply || data.error || "I could not answer just now." }]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", text: "The assistant could not be reached." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" aria-label="Close assistant" onClick={onClose} />
      <section className="relative flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-surface shadow-[var(--gbam-shadow-float)]">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-sm font-medium text-ink">Gbam assistant</p>
            <p className="text-xs text-ash-gray">Ask about your naira wallet</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle"><X className="h-4 w-4" /></button>
        </div>
        {!consented ? (
          <div className="space-y-3 overflow-y-auto px-5 pb-5">
            <h2 className="text-2xl font-medium text-ink">Before you chat</h2>
            <p className="text-sm leading-6 text-ash-gray">To answer, Gbam can send what you type plus your handle, balances, and recent activity to the assistant service. Your email and bank details stay out of that message.</p>
            <p className="text-sm leading-6 text-ash-gray">The assistant can prepare a payment, but nothing moves until you confirm it yourself.</p>
            <button type="button" onClick={() => { window.localStorage.setItem("gbam-assistant-ok", "1"); setConsented(true); }} className="min-h-12 w-full rounded-full bg-electric-iris text-sm font-semibold text-white">Agree and continue</button>
            <button type="button" onClick={onClose} className="min-h-12 w-full rounded-full bg-subtle text-sm font-medium text-ink">Not now</button>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-5 pb-5">
            {available === false ? <p className="rounded-2xl bg-subtle p-4 text-sm text-ash-gray">Gbam assistant is not connected yet. Your wallet still works. You can check balance, activity, card, and cash out from the cards below.</p> : null}
            <div className="grid grid-cols-2 gap-2">
              {([
                ["balance", "Balance", "See your naira total"],
                ["activity", "Recent activity", "Your latest moves"],
                ["card", "Your card", "Card preview"],
                ["cashout", "Cash out", "To your bank"],
              ] as const).map(([id, title, sub]) => (
                <button key={id} type="button" onClick={() => onQuick(id)} className="rounded-[20px] bg-canvas p-4 text-left">
                  <p className="text-sm font-medium text-ink">{title}</p>
                  <p className="mt-1 text-xs text-ash-gray">{sub}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 min-h-24 flex-1 space-y-2 overflow-y-auto">
              {messages.map((message, index) => (
                <p key={`${message.role}-${index}`} className={`rounded-2xl px-3 py-2 text-sm ${message.role === "user" ? "bg-electric-iris text-white" : "bg-canvas text-ink"}`}>{message.text}</p>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); void send(input); }}>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask anything" className="min-h-12 min-w-0 flex-1 rounded-full bg-canvas px-4 text-sm text-ink outline-none" />
              <button type="submit" disabled={busy} className="min-h-12 rounded-full bg-electric-iris px-4 text-sm font-medium text-white disabled:opacity-60">Send</button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}

export function ScanSheet({ onClose, onRecipient }: { onClose: () => void; onRecipient: (value: string) => void }) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("Paste a handle, Solana address, or Solana Pay link.");
  async function startCamera() {
    const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setNote("Camera scan is not available in this browser. Paste a handle or address instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = document.createElement("video");
      video.srcObject = stream;
      await video.play();
      const detector = new Detector({ formats: ["qr_code"] });
      const codes = await detector.detect(video);
      stream.getTracks().forEach((track) => track.stop());
      if (codes[0]?.rawValue) onRecipient(codes[0].rawValue);
      else setNote("No QR code was read. Paste the handle or address instead.");
    } catch {
      setNote("Camera permission was not granted. Paste a handle or address instead.");
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" aria-label="Close scan" onClick={onClose} />
      <section className="relative w-full max-w-md rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-float)]">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium text-ink">Scan to pay</h2>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-subtle"><X className="h-4 w-4" /></button>
        </div>
        <p className="mt-2 text-sm text-ash-gray">{note}</p>
        <button type="button" onClick={() => void startCamera()} className="mt-4 min-h-12 w-full rounded-full bg-electric-iris text-sm font-semibold text-white">Use camera</button>
        <input value={value} onChange={(event) => setValue(event.target.value)} placeholder="name@gbam.sol or address" className="mt-3 min-h-12 w-full rounded-2xl border border-border bg-canvas px-4 text-sm text-ink outline-none" />
        <button type="button" onClick={() => value.trim() && onRecipient(value.trim())} className="mt-3 min-h-12 w-full rounded-full bg-subtle text-sm font-medium text-ink">Continue</button>
      </section>
    </div>
  );
}

export function EarnExtras({ apy, hidden }: { apy: number; hidden: boolean }) {
  const [range, setRange] = useState<"1y" | "3y" | "5y" | "10y">("1y");
  const [roundUp, setRoundUp] = useState(false);
  const years = range === "1y" ? 1 : range === "3y" ? 3 : range === "5y" ? 5 : 10;
  const bars = Array.from({ length: 8 }, (_, index) => 18 + index * (years * 3));
  return (
    <div className="space-y-4">
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-ink">Projected balance</p>
          <span className="rounded-full bg-deep-verdant/15 px-2 py-1 text-[11px] font-medium text-deep-verdant">{apy.toFixed(1)}% APY estimate</span>
        </div>
        <p className="mt-1 text-xs text-ash-gray">Estimate only. Real earn backends are not live yet.</p>
        <div className="mt-4 flex h-32 items-end gap-2">
          {bars.map((height, index) => <div key={index} className="flex-1 rounded-t-md bg-electric-iris/80" style={{ height: `${Math.min(100, height)}%` }} />)}
        </div>
        <div className="mt-3 flex gap-2">
          {(["1y", "3y", "5y", "10y"] as const).map((id) => (
            <button key={id} type="button" onClick={() => setRange(id)} className={`min-h-8 rounded-full px-3 text-xs font-medium ${range === id ? "bg-electric-iris text-white" : "bg-subtle text-ash-gray"}`}>{id}</button>
          ))}
        </div>
        {hidden ? <p className="mt-2 text-xs text-ash-gray">Balance is hidden.</p> : null}
      </section>
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <p className="text-sm font-medium text-ink">Where your money earns</p>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-ink">Solana stablecoin yield</span><span className="text-ash-gray">Preview</span></div>
          <div className="flex justify-between"><span className="text-ink">cNGN cash pocket</span><span className="text-ash-gray">Spendable</span></div>
        </div>
      </section>
      <section className="rounded-[28px] bg-surface p-5 shadow-[var(--gbam-shadow-card)]">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-ink">Goals</p>
          <button type="button" className="text-xs font-medium text-electric-iris">New goal</button>
        </div>
        <p className="mt-2 text-sm text-ash-gray">No goals yet. Goal saving is a preview.</p>
        <label className="mt-4 flex items-center justify-between text-sm text-ink">
          Round-up and save
          <input type="checkbox" checked={roundUp} onChange={(event) => setRoundUp(event.target.checked)} />
        </label>
      </section>
    </div>
  );
}

export { CreditCard, Sprout };
