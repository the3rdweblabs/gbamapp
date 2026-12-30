import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { readPref, writePref } from "@/lib/prefs";
import { X } from "lucide-react-native";
import { API_URL } from "@/lib/env";
import { useSheetMaxHeight, useSheets } from "@/lib/sheets";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";
import { formatNgn } from "@gbam/core";

export function AssistantSheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const palette = usePalette();
  const maxHeight = useSheetMaxHeight();
  const { openSheet } = useSheets();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const [consented, setConsented] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);

  useEffect(() => {
    void readPref("gbam-assistant-ok").then((value) => setConsented(value === "1"));
    void fetch(`${API_URL.replace(/\/$/, "")}/api/assistant`)
      .then((res) => res.json())
      .then((data: { available?: boolean }) => setAvailable(Boolean(data.available)))
      .catch(() => setAvailable(false));
  }, []);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setBusy(true);
    try {
      const naira = walletData?.nairaBalance ?? session?.nairaBalance ?? 0;
      const response = await fetch(`${API_URL.replace(/\/$/, "")}/api/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          context: `Handle ${wallet?.publicHandle ?? wallet?.handle ?? "unknown"}. Naira balance ${formatNgn(naira)}.`,
        }),
      });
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
    <View className="rounded-[28px] bg-surface p-5" style={{ maxHeight }}>
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-sm font-medium text-ink">Gbam assistant</Text>
          <Text className="text-xs text-ash-gray">Ask about your naira wallet</Text>
        </View>
        <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-subtle"><X color={palette.ink} size={16} /></Pressable>
      </View>
      {!consented ? (
        <View className="mt-4 gap-3">
          <Text className="text-2xl font-medium text-ink">Before you chat</Text>
          <Text className="text-sm leading-6 text-ash-gray">To answer, Gbam can send what you type plus your handle, balances, and recent activity to the assistant service. Your email and bank details stay out of that message.</Text>
          <Text className="text-sm leading-6 text-ash-gray">The assistant can prepare a payment, but nothing moves until you confirm it yourself.</Text>
          <Pressable onPress={() => { void writePref("gbam-assistant-ok", "1"); setConsented(true); }} className="min-h-12 items-center justify-center rounded-pill bg-electric-iris">
            <Text className="text-sm font-semibold text-white">Agree and continue</Text>
          </Pressable>
          <Pressable onPress={onClose} className="min-h-12 items-center justify-center rounded-pill bg-subtle">
            <Text className="text-sm font-medium text-ink">Not now</Text>
          </Pressable>
        </View>
      ) : (
        <View className="mt-4 gap-3">
          {available === false ? <Text className="rounded-2xl bg-subtle p-4 text-sm text-ash-gray">Gbam assistant is not connected yet. Your wallet still works. You can check balance, activity, card, and cash out from the cards below.</Text> : null}
          <View className="flex-row flex-wrap gap-2">
            {[
              ["Balance", () => undefined],
              ["Recent activity", () => { onClose(); router.push("/(tabs)/activity"); }],
              ["Your card", () => { onClose(); router.push("/(tabs)/cards"); }],
              ["Cash out", () => { onClose(); router.push("/(tabs)/ramps"); }],
            ].map(([label, action]) => (
              <Pressable key={String(label)} onPress={action as () => void} className="w-[48%] rounded-[20px] bg-canvas p-4">
                <Text className="text-sm font-medium text-ink">{label as string}</Text>
              </Pressable>
            ))}
          </View>
          <ScrollView style={{ maxHeight: 160 }}>
            {messages.map((message, index) => (
              <Text key={`${message.role}-${index}`} className={`mb-2 rounded-2xl px-3 py-2 text-sm ${message.role === "user" ? "bg-electric-iris text-white" : "bg-canvas text-ink"}`}>{message.text}</Text>
            ))}
          </ScrollView>
          <View className="flex-row gap-2">
            <TextInput value={input} onChangeText={setInput} placeholder="Ask anything" placeholderTextColor={palette.mist} className="min-h-12 flex-1 rounded-pill bg-canvas px-4 text-sm text-ink" />
            <Pressable onPress={() => void send(input)} disabled={busy} className="min-h-12 items-center justify-center rounded-pill bg-electric-iris px-4">
              <Text className="text-sm font-medium text-white">Send</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => openSheet("receive")}><Text className="text-center text-xs text-ash-gray">Receive stays available from Home.</Text></Pressable>
        </View>
      )}
    </View>
  );
}
