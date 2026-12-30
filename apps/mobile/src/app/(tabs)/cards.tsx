import { ScrollView, Text, View } from "react-native";
import { AppHeader } from "@/components/AppHeader";
import { Image } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import wordmarkWhite from "../../../assets/wordmark-tight-white.png";
import { usePrivy } from "@privy-io/expo";

export default function CardsScreen() {
  const { logout } = usePrivy();
  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }}>
        <Text className="text-ink" style={{ fontSize: 30, lineHeight: 45, letterSpacing: -0.9 }}>gbam! card</Text>
        <View className="items-center px-2">
        <View className="aspect-[1.586] w-full max-w-[400px] overflow-hidden rounded-[28px] bg-[#252525] p-7" style={{ shadowColor: "#000", shadowOpacity: 0.24, shadowRadius: 38, shadowOffset: { width: 0, height: 22 }, elevation: 8 }}>
          <View className="absolute inset-0 bg-[#101010] opacity-40" />
          <View className="absolute left-0 top-0 h-full w-1/2 bg-[#444444] opacity-30" />
          <View className="absolute -right-12 -top-10 h-40 w-40 rounded-[42%] bg-white/[0.045]" />
          <View className="absolute right-[-42px] top-[72px] h-44 w-44 rotate-45 rounded-[34px] bg-black/20" />
          <View className="absolute bottom-8 left-[39%] h-28 w-28 rounded-t-full bg-white/[0.045]" />
          <View className="absolute bottom-0 right-0 h-8 w-32 bg-black/20" />
          <View className="flex-row items-start justify-between">
            <Image source={wordmarkWhite} style={{ width: 95, height: 28 }} resizeMode="contain" accessibilityLabel="gbam!" />
            <Text className="rounded-pill bg-white/10 px-3 py-1 text-[11px] font-medium text-white/75">Virtual</Text>
          </View>
          <View className="absolute bottom-7 left-7 flex-row gap-1.5">
            {["••", "••••", "••••", "••••"].map((group, index) => (
              <Text key={`${group}-${index}`} className="text-sm text-white/90" style={{ letterSpacing: 2.8 }}>{group}</Text>
            ))}
          </View>
        </View>
        </View>
        <View className="rounded-xl border border-border bg-surface p-6">
          <Text className="self-start rounded-pill bg-subtle px-3 py-1 text-xs font-medium text-ash-gray">Coming soon</Text>
          <Text className="mt-3 text-xl font-medium text-ink">Your Gbam card is on the way</Text>
          <Text className="mt-2 text-sm leading-6 text-ash-gray">Card features are not available yet. You can’t create or use a card at this time.</Text>
          <View className="mt-5 min-h-12 items-center justify-center overflow-hidden rounded-pill opacity-80" style={{ shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }}>
            <Svg style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} width="100%" height="100%">
              <Defs>
                <LinearGradient id="cardSoon" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#333333" />
                  <Stop offset="1" stopColor="#090909" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#cardSoon)" />
            </Svg>
            <Text className="text-sm font-semibold text-white">Coming soon</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
