import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, ShieldCheck, X } from "lucide-react-native";
import { usePrivy } from "@privy-io/expo";
import { Field } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function WalletScreen() {
  const router = useRouter();
  const { user } = usePrivy();
  const { walletData, session, solanaAddress, client, refresh } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const address = wallet?.address ?? solanaAddress ?? "";
  const [copied, setCopied] = useState(false);
  const [snsName, setSnsName] = useState("");
  const [snsError, setSnsError] = useState<string | null>(null);
  const email = user && "email" in user ? undefined : undefined;
  void email;

  return (
    <View className="flex-1 justify-end bg-black/40 px-3 pb-4">
      <View className="max-h-[92%] gap-4 rounded-xl border border-border bg-surface p-5">
        <View className="flex-row items-start justify-between">
          <View>
            <Text className="text-xs text-ash-gray">Privy account</Text>
            <Text className="mt-1 text-xl font-medium text-ink">Wallet and sign-in</Text>
          </View>
          <Pressable onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
            <X color="#6b6b6b" size={16} />
          </Pressable>
        </View>
        <View className="rounded-lg bg-subtle p-4">
          <View className="flex-row items-center gap-2">
            <ShieldCheck color="#15846e" size={16} />
            <Text className="text-sm font-medium text-ink">Signed in with</Text>
          </View>
          <Text className="mt-3 text-sm text-ash-gray">{user?.id ?? "Privy authenticated account"}</Text>
        </View>
        <View className="gap-2 rounded-lg border border-border p-4">
          <Text className="text-xs text-ash-gray">Solana wallet</Text>
          <Text className="font-mono text-xs leading-5 text-ink">{address || "Creating wallet..."}</Text>
          <Pressable
            onPress={() => {
              if (!address) return;
              void Clipboard.setStringAsync(address).then(() => setCopied(true));
            }}
            className="mt-1 min-h-9 flex-row items-center gap-2 self-start rounded-pill bg-subtle px-3"
          >
            {copied ? <Check color="#0a0a0a" size={14} /> : <Copy color="#0a0a0a" size={14} />}
            <Text className="text-xs font-medium text-ink">{copied ? "Copied" : "Copy address"}</Text>
          </Pressable>
        </View>
        <View className="rounded-lg border border-border p-4">
          <Text className="text-xs text-ash-gray">Solana Name Service</Text>
          <Text className="mt-1 text-sm font-medium text-ink">{wallet?.snsSubdomain || "No .sol name linked"}</Text>
          <Text className="mt-1 text-xs leading-5 text-ash-gray">A linked name is checked against the address of this Privy wallet.</Text>
          <View className="mt-3 flex-row gap-2">
            <View className="flex-1">
              <Field value={snsName} onChangeText={setSnsName} placeholder="yourname.sol" autoCapitalize="none" />
            </View>
            <Pressable
              onPress={() => {
                if (!address || !snsName.trim()) return;
                void client.createSession({ address, snsDomain: snsName.trim() }).then(() => refresh()).catch((cause) => {
                  setSnsError(cause instanceof Error ? cause.message : "Could not link that name.");
                });
              }}
              className="min-h-10 items-center justify-center rounded-lg bg-ink px-4"
            >
              <Text className="text-xs font-medium text-canvas">Link name</Text>
            </Pressable>
          </View>
          {snsError ? <Text className="mt-2 text-xs text-red-600">{snsError}</Text> : null}
        </View>
      </View>
    </View>
  );
}
