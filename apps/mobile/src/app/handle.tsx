import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { ErrorText, Field, PrimaryButton } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useWalletSession } from "@/lib/wallet-session";

export default function HandleScreen() {
  const router = useRouter();
  const { client, walletData, session, refresh } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const claimed = Boolean(wallet?.publicHandleChangeUsed);

  async function claim() {
    setBusy(true);
    setError(null);
    try {
      await client.claimHandle(draft.trim());
      await refresh();
      router.back();
    } catch (cause) {
      setError(friendlyError(cause, "Could not claim that handle."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 items-center justify-end bg-black/40 px-3 pb-4">
      <View className="w-full max-w-md rounded-xl border border-border bg-surface p-6">
        <View className="flex-row items-start justify-between gap-4">
          <View className="flex-1">
            <Text className="text-xs font-semibold uppercase tracking-wide text-electric-iris">Payment handle</Text>
            <Text className="mt-2 text-2xl font-medium text-ink">{claimed ? "Your gbam! handle" : "Claim your custom handle"}</Text>
          </View>
          <Pressable onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
            <X color="#0a0a0a" size={16} />
          </Pressable>
        </View>
        {claimed ? (
          <Text className="mt-4 text-sm leading-6 text-ash-gray">
            Your public payment handle is <Text className="font-medium text-ink">{wallet?.publicHandle ?? wallet?.handle}</Text>. Handles are fixed after they’re claimed.
          </Text>
        ) : (
          <View className="mt-5 gap-4">
            <Text className="text-sm leading-6 text-ash-gray">
              Your generated handle is {wallet?.publicHandle ?? wallet?.handle ?? "not set"}. You can claim one custom handle now; it cannot be changed afterward.
            </Text>
            <View className="flex-row items-center rounded-lg border border-border bg-canvas">
              <View className="flex-1">
                <Field value={draft} onChangeText={setDraft} placeholder="yourname" maxLength={20} autoCapitalize="none" />
              </View>
              <Text className="pr-4 text-sm text-ash-gray">@gbam.sol</Text>
            </View>
            <Text className="text-xs leading-5 text-ash-gray">3-20 letters, numbers, hyphens, or underscores.</Text>
            {error ? <ErrorText>{error}</ErrorText> : null}
            <PrimaryButton label={busy ? "Claiming handle..." : "Claim handle"} onPress={() => void claim()} disabled={busy || !draft.trim()} />
          </View>
        )}
      </View>
    </View>
  );
}
