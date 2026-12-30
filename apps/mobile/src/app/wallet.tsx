import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, ShieldCheck, X } from "lucide-react-native";
import { useLinkEmail, usePrivy } from "@privy-io/expo";
import { Field } from "@/components/ui";
import { useSheetMaxHeight, useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

type LinkedAccount = {
  type?: string;
  address?: string;
  email?: string | null;
};

function signInMethods(user: { linked_accounts?: LinkedAccount[] } | null | undefined, fallbackEmail?: string) {
  const methods: string[] = [];
  for (const account of user?.linked_accounts ?? []) {
    if (account.type === "email" && account.address) methods.push(`Email · ${account.address}`);
    if (account.type === "google_oauth" && account.email) methods.push(`Google · ${account.email}`);
    if (account.type === "apple_oauth" && account.email) methods.push(`Apple · ${account.email}`);
  }
  if (methods.length === 0 && fallbackEmail) methods.push(`Email · ${fallbackEmail}`);
  return methods;
}

export function WalletSheet({ onClose }: { onClose: () => void }) {
  const { user } = usePrivy();
  const { sendCode, linkWithCode } = useLinkEmail();
  const { walletData, session, solanaAddress, client, refresh } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const address = wallet?.address ?? solanaAddress ?? "";
  const methods = signInMethods(user as { linked_accounts?: LinkedAccount[] } | null, wallet?.email);
  const hasEmail = methods.some((method) => method.startsWith("Email ·"));
  const [copied, setCopied] = useState(false);
  const [snsName, setSnsName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [snsError, setSnsError] = useState<string | null>(null);
  const [linkEmail, setLinkEmail] = useState("");
  const [linkCode, setLinkCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [linking, setLinking] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const maxHeight = useSheetMaxHeight();
  const palette = usePalette();

  async function submitEmailLink() {
    setLinkError(null);
    setLinking(true);
    try {
      if (!awaitingCode) {
        await sendCode({ email: linkEmail.trim() });
        setAwaitingCode(true);
        return;
      }
      await linkWithCode({ code: linkCode.trim(), email: linkEmail.trim() });
      setLinkOpen(false);
      setAwaitingCode(false);
      setLinkEmail("");
      setLinkCode("");
    } catch (cause) {
      setLinkError(cause instanceof Error ? cause.message : "Could not link that email.");
    } finally {
      setLinking(false);
    }
  }

  return (
      <ScrollView className="rounded-[24px] border border-border bg-surface" style={{ maxHeight, flexGrow: 0 }} contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View className="flex-row items-start justify-between">
          <View>
            <Text className="text-xs text-ash-gray">Privy account</Text>
            <Text className="mt-1 text-xl font-medium text-ink">Wallet and sign-in</Text>
          </View>
          <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
            <X color={palette.ink} size={16} />
          </Pressable>
        </View>
        <View className="rounded-2xl bg-subtle p-4">
          <View className="flex-row items-center gap-2">
            <ShieldCheck color="#15846e" size={16} />
            <Text className="text-sm font-medium text-ink">Signed in with</Text>
          </View>
          <View className="mt-3 gap-2">
            {methods.length === 0 ? <Text className="text-sm text-ash-gray">Privy authenticated account</Text> : null}
            {methods.map((method) => (
              <View key={method} className="flex-row items-start gap-2">
                <Check color="#15846e" size={14} />
                <Text className="min-w-0 flex-1 text-sm text-ash-gray">{method}</Text>
              </View>
            ))}
          </View>
          {!hasEmail ? (
            <Pressable onPress={() => setLinkOpen((open) => !open)} className="mt-3">
              <Text className="text-xs font-medium text-electric-iris">Link an email address</Text>
            </Pressable>
          ) : null}
          {linkOpen && !hasEmail ? (
            <View className="mt-3 gap-2">
              <Field value={awaitingCode ? linkCode : linkEmail} onChangeText={awaitingCode ? setLinkCode : setLinkEmail} placeholder={awaitingCode ? "Email code" : "Email"} autoCapitalize="none" keyboardType={awaitingCode ? "number-pad" : "email-address"} />
              <Pressable onPress={() => void submitEmailLink()} disabled={linking} className="min-h-10 items-center justify-center rounded-lg bg-ink px-4">
                <Text className="text-xs font-medium text-canvas">{linking ? "Linking..." : awaitingCode ? "Verify email" : "Send code"}</Text>
              </Pressable>
              {linkError ? <Text className="text-xs text-red-600">{linkError}</Text> : null}
            </View>
          ) : null}
        </View>
        <View className="gap-2 rounded-2xl border border-border p-4">
          <Text className="text-xs text-ash-gray">Solana wallet</Text>
          <Text className="font-mono text-xs leading-5 text-ink">{address || "Creating wallet..."}</Text>
          <Pressable
            onPress={() => {
              if (!address) return;
              void Clipboard.setStringAsync(address).then(() => setCopied(true));
            }}
            className="mt-1 min-h-9 flex-row items-center gap-2 self-start rounded-pill bg-subtle px-3"
          >
            {copied ? <Check color={palette.ink} size={14} /> : <Copy color={palette.ink} size={14} />}
            <Text className="text-xs font-medium text-ink">{copied ? "Copied" : "Copy address"}</Text>
          </Pressable>
        </View>
        <View className="rounded-2xl border border-border p-4">
          <Text className="text-xs text-ash-gray">Solana Name Service</Text>
          <Text className="mt-1 text-sm font-medium text-ink">{wallet?.snsSubdomain || "No .sol name linked"}</Text>
          <Text className="mt-1 text-xs leading-5 text-ash-gray">A linked name is checked against the address of this Privy wallet.</Text>
          <View className="mt-3 flex-row gap-2">
            <View className="flex-1">
              <Field value={snsName} onChangeText={setSnsName} placeholder="yourname.sol" autoCapitalize="none" />
            </View>
            <Pressable
              onPress={() => {
                if (!address || !snsName.trim() || savingName) return;
                setSavingName(true);
                setSnsError(null);
                void client.createSession({ address, snsDomain: snsName.trim() }).then(() => refresh()).catch((cause) => {
                  setSnsError(cause instanceof Error ? cause.message : "Could not link that name.");
                }).finally(() => setSavingName(false));
              }}
              disabled={!snsName.trim() || savingName}
              className={`min-h-10 items-center justify-center rounded-lg bg-ink px-4 ${!snsName.trim() || savingName ? "opacity-50" : ""}`}
            >
              <Text className="text-xs font-medium text-canvas">{savingName ? "Checking…" : "Link name"}</Text>
            </Pressable>
          </View>
          {snsError ? <Text className="mt-2 text-xs text-red-600">{snsError}</Text> : null}
        </View>
      </ScrollView>
  );
}

export default function WalletRoute() {
  const router = useRouter();
  const { openSheet } = useSheets();
  useEffect(() => {
    openSheet("wallet");
    router.replace("/(tabs)");
  }, [openSheet, router]);
  return null;
}
