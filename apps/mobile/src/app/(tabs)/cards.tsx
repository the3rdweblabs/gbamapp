import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { usePrivy } from "@privy-io/expo";
import { AppHeader } from "@/components/AppHeader";
import wordmarkWhite from "../../../assets/wordmark-tight-white.png";

export default function CardsScreen() {
  const { logout } = usePrivy();
  const [design, setDesign] = useState<"iris" | "saffron" | "ink">("iris");
  const bg = design === "saffron" ? "#7a5410" : design === "ink" ? "#1a1228" : "#8052ff";

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 148, gap: 16 }}>
        <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>Cards</Text>
        <Text className="text-sm text-ash-gray">A Gbam virtual card preview. Nothing is issued yet.</Text>
        <View className="rounded-[28px] bg-surface p-6">
          <Text className="text-xl font-medium text-ink">Verify your identity to use a card</Text>
          <Text className="mt-2 text-sm leading-6 text-ash-gray">A short ID and selfie check will unlock the card later. It is not available in this preview, and no check is collected now.</Text>
          <View className="mt-5 min-h-12 items-center justify-center rounded-pill bg-electric-iris opacity-60">
            <Text className="text-sm font-semibold text-white">Verify identity, coming soon</Text>
          </View>
        </View>
        <View className="aspect-[1.586] overflow-hidden rounded-[28px] p-6" style={{ backgroundColor: bg }}>
          <View className="flex-row items-start justify-between">
            <Image source={wordmarkWhite} style={{ width: 95, height: 28 }} resizeMode="contain" accessibilityLabel="gbam!" />
            <Text className="rounded-pill bg-white/15 px-3 py-1 text-[11px] font-medium text-white">Virtual preview</Text>
          </View>
          <Text className="absolute bottom-6 left-6 text-sm tracking-[2px] text-white/90">•••• •••• •••• ••••</Text>
        </View>
        <View className="rounded-[28px] bg-surface p-5">
          <Text className="text-sm font-medium text-ink">Customize card</Text>
          <Text className="mt-1 text-xs text-ash-gray">Pick a Gbam design before a card can be issued.</Text>
          <View className="mt-3 flex-row gap-2">
            {(["iris", "saffron", "ink"] as const).map((id) => (
              <Pressable key={id} onPress={() => setDesign(id)} className={`min-h-10 items-center justify-center rounded-pill px-4 ${design === id ? "bg-electric-iris" : "bg-subtle"}`}>
                <Text className={`text-xs font-medium ${design === id ? "text-white" : "text-ink"}`}>{id === "iris" ? "Iris" : id === "saffron" ? "Saffron" : "Night"}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View className="rounded-[28px] border border-border bg-surface p-5">
          <Text className="text-sm font-medium text-ink">Top up to issue</Text>
          <Text className="mt-1 text-sm leading-6 text-ash-gray">When cards go live, you will add naira first, then the virtual card can be issued. Top-up for cards is not wired yet.</Text>
        </View>
      </ScrollView>
    </View>
  );
}
