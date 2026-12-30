import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { QrCode, Settings } from "lucide-react-native";
import { Logo } from "@/components/Logo";
import { useSheets } from "@/lib/sheets";
import { useThemeMode } from "@/lib/theme";
import { useWalletSession } from "@/lib/wallet-session";
import { usePalette } from "@/lib/colors";

export function AppHeader({ onSignOut: _onSignOut }: { onSignOut: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { openSheet } = useSheets();
  const { dark } = useThemeMode();
  const palette = usePalette();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const handle = wallet?.publicHandle ?? wallet?.handle ?? "gbam";
  const initials = handle.replace("@gbam.sol", "").slice(0, 2).toUpperCase() || "GB";

  return (
    <View className="flex-row items-center justify-between px-4" style={{ paddingTop: insets.top, height: 72 + insets.top }}>
      <Pressable onPress={() => router.replace("/(tabs)")} accessibilityLabel="gbam home">
        <Logo width={88} />
      </Pressable>
      <Pressable onPress={() => openSheet("receive")} className="min-h-[38px] flex-row items-center gap-2 rounded-pill bg-surface py-1 pl-1 pr-3">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-electric-iris">
          <Text className="text-xs font-semibold text-white">{initials}</Text>
        </View>
        <Text className="text-xs font-medium text-ink" numberOfLines={1} ellipsizeMode="tail" style={{ maxWidth: 72 }}>{handle}</Text>
        <QrCode color={dark ? "#b3a9c4" : "#5c5470"} size={14} />
      </Pressable>
      <Pressable onPress={() => router.push("/(tabs)/settings")} accessibilityLabel="Settings" className="h-10 w-10 items-center justify-center rounded-2xl bg-surface">
        <Settings color={palette.ink} size={16} />
      </Pressable>
    </View>
  );
}
