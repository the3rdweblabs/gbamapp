import { useState, type ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import {
  AtSign,
  Bot,
  Landmark,
  Link2,
  LogOut,
  Moon,
  QrCode,
  Receipt,
  Sun,
  Wallet,
} from "lucide-react-native";
import { Logo } from "@/components/Logo";
import { useSheets } from "@/lib/sheets";
import { useThemeMode } from "@/lib/theme";
import { useWalletSession } from "@/lib/wallet-session";

export function AppHeader({ onSignOut }: { onSignOut: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { openSheet } = useSheets();
  const { dark, toggle } = useThemeMode();
  const { walletData, session } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const handle = wallet?.publicHandle ?? wallet?.handle ?? "gbam";
  const [open, setOpen] = useState(false);
  const initials = handle === "ada@gbam.sol" ? "AD" : "TU";

  function go(path: string) {
    setOpen(false);
    router.push(path as never);
  }

  function openNamedSheet(name: "receive" | "handle" | "wallet") {
    setOpen(false);
    openSheet(name);
  }

  return (
    <View className="flex-row items-center justify-between px-4" style={{ paddingTop: insets.top, height: 76 + insets.top }}>
      <Pressable onPress={() => router.replace("/(tabs)")}>
        <Logo width={108} />
      </Pressable>
      <View className="flex-row items-center gap-2">
        <Pressable onPress={() => openSheet("receive")} className="min-h-[38px] flex-row items-center gap-1.5 rounded-pill px-3">
          <Text className="text-xs font-medium text-ink" numberOfLines={1} ellipsizeMode="tail" style={{ maxWidth: 88 }}>{handle}</Text>
          <QrCode color={dark ? "#9a9a9a" : "#6b6b6b"} size={14} />
        </Pressable>
        <Pressable onPress={() => setOpen(true)} className="h-10 w-10 items-center justify-center rounded-full bg-electric-iris">
          <Text className="text-sm font-semibold text-white">{initials}</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => setOpen(false)}>
        <View className={`flex-1 ${dark ? "dark" : ""}`}>
        <Pressable className="flex-1" onPress={() => setOpen(false)}>
          <View className="absolute right-4 w-72 rounded-[24px] border p-2" style={{ top: insets.top + 68, backgroundColor: dark ? "#111114" : "#ffffff", borderColor: dark ? "#232329" : "#e6e6e8", shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 36, shadowOffset: { width: 0, height: 12 }, elevation: 8 }}>
            <View className="flex-row items-center gap-3 border-b px-3 py-3" style={{ borderBottomColor: dark ? "#232329" : "#e6e6e8" }}>
              <View className="h-10 w-10 items-center justify-center rounded-full bg-electric-iris">
                <Text className="text-sm font-semibold text-white">{initials}</Text>
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-sm font-medium" numberOfLines={1} style={{ color: dark ? "#ffffff" : "#0a0a0a" }}>{handle}</Text>
                <Text className="text-xs" numberOfLines={1} style={{ color: dark ? "#9a9a9a" : "#6b6b6b" }}>{wallet?.email ?? "Privy account"}</Text>
              </View>
            </View>
            <View className="py-1.5">
            <MenuRow dark={dark} icon={<Link2 color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Share payment link" onPress={() => { void Clipboard.setStringAsync(`https://gbamapp.vercel.app/?pay=${encodeURIComponent(handle)}`); setOpen(false); }} />
            <MenuRow dark={dark} icon={<Receipt color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Activity" onPress={() => go("/(tabs)/activity")} />
            <MenuRow dark={dark} icon={<Landmark color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Add money & cash out" onPress={() => go("/(tabs)/ramps")} />
            <MenuRow dark={dark} icon={<QrCode color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Solana Pay QR" onPress={() => openNamedSheet("receive")} />
            <MenuRow dark={dark} icon={<Bot color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Agent Passes & Requests" onPress={() => go("/(tabs)/earn")} />
            <MenuRow dark={dark} icon={<AtSign color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label={wallet?.publicHandleChangeUsed ? "Payment handle" : "Claim a custom handle"} onPress={() => openNamedSheet("handle")} />
            <MenuRow dark={dark} icon={<Wallet color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Wallet & Signing Mode" onPress={() => openNamedSheet("wallet")} />
            <MenuRow dark={dark} icon={dark ? <Sun color="#ffb829" size={16} /> : <Moon color="#6b6b6b" size={16} />} label={dark ? "Light mode" : "Dark mode (Dala Void)"} onPress={() => { toggle(); }} />
            </View>
            <View className="border-t pt-1.5" style={{ borderTopColor: dark ? "#232329" : "#e6e6e8" }}>
              <MenuRow icon={<LogOut color={dark ? "#9a9a9a" : "#6b6b6b"} size={16} />} label="Sign out / Onboarding" onPress={() => { setOpen(false); onSignOut(); }} dark={dark} />
            </View>
          </View>
        </Pressable>
        </View>
      </Modal>
    </View>
  );
}

function MenuRow({ icon, label, onPress, dark }: { icon: ReactNode; label: string; onPress: () => void; dark: boolean }) {
  return (
    <Pressable onPress={onPress} className="min-h-[42px] flex-row items-center gap-3 rounded-lg px-3 py-2.5">
      {icon}
      <Text className="text-sm" style={{ color: dark ? "#ffffff" : "#0a0a0a" }}>{label}</Text>
    </Pressable>
  );
}
