import { ScrollView, Text, View } from "react-native";
import { AppHeader } from "@/components/AppHeader";
import { Image } from "react-native";
import wordmarkWhite from "../../../assets/wordmark-tight-white.png";
import { usePrivy } from "@privy-io/expo";

export default function CardsScreen() {
  const { logout } = usePrivy();
  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 20 }}>
        <Text className="text-[30px] tracking-tight text-ink">gbam! card</Text>
        <View className="aspect-[1.586] w-full overflow-hidden rounded-[28px] bg-[#252525] p-7">
          <View className="flex-row items-start justify-between">
            <Image source={wordmarkWhite} style={{ width: 104, height: 31 }} resizeMode="contain" accessibilityLabel="gbam!" />
            <Text className="rounded-pill bg-white/10 px-3 py-1 text-[11px] font-medium text-white/75">Virtual</Text>
          </View>
          <Text className="absolute bottom-7 left-7 text-sm tracking-[4px] text-white/90">••••  ••••  ••••  ••••</Text>
        </View>
        <View className="rounded-xl border border-border bg-surface p-6">
          <Text className="self-start rounded-pill bg-subtle px-3 py-1 text-xs font-medium text-ash-gray">Coming soon</Text>
          <Text className="mt-3 text-xl font-medium text-ink">Your Gbam card is on the way</Text>
          <Text className="mt-2 text-sm leading-6 text-ash-gray">Card features are not available yet. You can’t create or use a card at this time.</Text>
          <View className="mt-5 min-h-12 items-center justify-center rounded-pill bg-ink opacity-80">
            <Text className="text-sm font-semibold text-canvas">Coming soon</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
