import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { useSheetMaxHeight } from "@/lib/sheets";
import { usePalette } from "@/lib/colors";

export function AddMoneySheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const palette = usePalette();
  const maxHeight = useSheetMaxHeight();

  function go(path: string) {
    onClose();
    router.push(path as never);
  }

  return (
    <View className="rounded-[28px] bg-surface p-5" style={{ maxHeight }}>
      <View className="mb-3 h-1.5 w-12 self-center rounded-pill bg-border" />
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-medium text-ink">Add money</Text>
          <Text className="mt-1 text-sm text-ash-gray">It lands in your wallet, shown in naira.</Text>
        </View>
        <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-subtle">
          <X color={palette.ink} size={16} />
        </Pressable>
      </View>
      <View className="mt-4 overflow-hidden rounded-[22px] bg-canvas">
        <Pressable onPress={() => go("/(tabs)/ramps")} className="flex-row items-center justify-between px-4 py-4">
          <View>
            <Text className="text-sm font-medium text-ink">cNGN or bank</Text>
            <Text className="text-xs text-ash-gray">Coming soon</Text>
          </View>
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-deep-verdant"><Text className="text-[10px] font-semibold text-white">₦</Text></View>
        </Pressable>
        <Pressable onPress={() => go("/(tabs)/deposit")} className="flex-row items-center justify-between border-t border-border px-4 py-4">
          <View>
            <Text className="text-sm font-medium text-ink">Crypto</Text>
            <Text className="text-xs text-ash-gray">From any wallet or exchange</Text>
          </View>
          <View className="flex-row">
            <View className="h-7 w-7 items-center justify-center rounded-lg bg-electric-iris"><Text className="text-[10px] font-semibold text-white">U</Text></View>
            <View className="-ml-1 h-7 w-7 items-center justify-center rounded-lg bg-saffron-spark"><Text className="text-[10px] font-semibold text-white">U</Text></View>
          </View>
        </Pressable>
        <Pressable onPress={() => go("/(tabs)/deposit")} className="flex-row items-center justify-between border-t border-border px-4 py-4">
          <View>
            <Text className="text-sm font-medium text-ink">Solana wallet</Text>
            <Text className="text-xs text-ash-gray">Send USDC, USDG, or cNGN to your address</Text>
          </View>
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-electric-iris"><Text className="text-[10px] font-semibold text-white">U</Text></View>
        </Pressable>
      </View>
    </View>
  );
}
