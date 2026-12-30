import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { ErrorText, PrimaryButton } from "@/components/ui";
import { friendlyError } from "@/lib/errors";
import { useSheetMaxHeight, useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

export function HandleSheet({ onClose }: { onClose: () => void }) {
  const { client, walletData, session, refresh } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const claimed = Boolean(wallet?.publicHandleChangeUsed);
  const publicHandle = wallet?.publicHandle ?? wallet?.handle ?? "";
  const breakableHandle = publicHandle.split("").join("\u200b");
  const palette = usePalette();
  const [focused, setFocused] = useState(true);
  const maxHeight = useSheetMaxHeight();
  const openedAt = useRef(Date.now());

  async function claim() {
    setBusy(true);
    setError(null);
    try {
      await client.claimHandle(draft.trim());
      await refresh();
      onClose();
    } catch (cause) {
      setError(friendlyError(cause, "Could not claim that handle."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="w-full max-w-md rounded-3xl border border-border bg-surface p-6" style={{ maxHeight }}>
      <View className="flex-row items-start justify-between gap-4">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-electric-iris">Payment handle</Text>
          <Text className="mt-2 text-2xl font-medium text-ink">{claimed ? "Your gbam! handle" : "Claim your custom handle"}</Text>
        </View>
        <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
          <X color={palette.ink} size={16} />
        </Pressable>
      </View>
      {claimed ? (
        <Text className="mt-4 text-sm leading-6 text-ash-gray">
          Your public payment handle is <Text className="font-medium text-ink">{breakableHandle}</Text>. Handles are fixed after they’re claimed.
        </Text>
      ) : (
        <View className="mt-5 gap-4">
          <Text className="text-sm leading-6 text-ash-gray">
            Your generated handle is {wallet?.publicHandle ?? wallet?.handle ?? "not set"}. You can claim one custom handle now; it cannot be changed afterward.
          </Text>
          <View className="flex-row items-center rounded-xl border bg-canvas" style={{ borderColor: focused ? "#8052ff" : palette.dark ? "#232329" : "#e6e6e8" }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                if (Date.now() - openedAt.current < 400) return;
                setFocused(false);
              }}
              placeholder="yourname"
              placeholderTextColor="#8e8e93"
              maxLength={20}
              autoCapitalize="none"
              autoFocus
              className="min-h-12 flex-1 bg-transparent px-4 text-sm text-ink"
            />
            <Text className="pr-4 text-sm text-ash-gray">@gbam.sol</Text>
          </View>
          <Text className="text-xs leading-5 text-ash-gray">3-20 letters, numbers, hyphens, or underscores.</Text>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <PrimaryButton label={busy ? "Claiming handle..." : "Claim handle"} onPress={() => void claim()} disabled={busy || !draft.trim()} />
        </View>
      )}
    </View>
  );
}

export default function HandleRoute() {
  const router = useRouter();
  const { openSheet } = useSheets();
  useEffect(() => {
    openSheet("handle");
    router.replace("/(tabs)");
  }, [openSheet, router]);
  return null;
}
