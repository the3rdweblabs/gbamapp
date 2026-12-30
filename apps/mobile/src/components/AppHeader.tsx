import { useState, type ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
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
import { useThemeMode } from "@/lib/theme";
import { useWalletSession } from "@/lib/wallet-session";

export function AppHeader({ onSignOut }: { onSignOut: () => void }) {
  const router = useRouter();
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

  return (
    <View className="h-[76px] flex-row items-center justify-between px-4">
      <Pressable onPress={() => router.replace("/(tabs)")}>
        <Logo width={108} />
      </Pressable>
      <View className="flex-row items-center gap-2">
        <Pressable onPress={() => router.push("/receive")} className="min-h-[38px] flex-row items-center gap-1.5 rounded-pill px-3">
          <Text className="max-w-[88px] text-xs font-medium text-ink" numberOfLines={1}>{handle}</Text>
          <QrCode color={dark ? "#9a9a9a" : "#6b6b6b"} size={14} />
        </Pressable>
        <Pressable onPress={() => setOpen(true)} className="h-10 w-10 items-center justify-center rounded-full bg-electric-iris">
          <Text className="text-sm font-semibold text-white">{initials}</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 bg-black/20" onPress={() => setOpen(false)}>
          <View className="absolute right-4 top-16 w-72 rounded-xl border border-border bg-surface p-2">
            <View className="flex-row items-center gap-3 border-b border-border px-3 py-3">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-electric-iris">
                <Text className="text-sm font-semibold text-white">{initials}</Text>
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-sm font-medium text-ink" numberOfLines={1}>{handle}</Text>
                <Text className="text-xs text-ash-gray" numberOfLines={1}>{wallet?.email ?? "Privy account"}</Text>
              </View>
            </View>
            <MenuRow icon={<Link2 color="#6b6b6b" size={16} />} label="Share payment link" onPress={() => { void Clipboard.setStringAsync(`https://gbamapp.vercel.app/?pay=${encodeURIComponent(handle)}`); setOpen(false); }} />
            <MenuRow icon={<Receipt color="#6b6b6b" size={16} />} label="Activity" onPress={() => go("/(tabs)/activity")} />
            <MenuRow icon={<Landmark color="#6b6b6b" size={16} />} label="Add money & cash out" onPress={() => go("/(tabs)/ramps")} />
            <MenuRow icon={<QrCode color="#6b6b6b" size={16} />} label="Solana Pay QR" onPress={() => go("/receive")} />
            <MenuRow icon={<Bot color="#6b6b6b" size={16} />} label="Agent Passes & Requests" onPress={() => go("/(tabs)/earn")} />
            <MenuRow icon={<AtSign color="#6b6b6b" size={16} />} label={wallet?.publicHandleChangeUsed ? "Payment handle" : "Claim a custom handle"} onPress={() => go("/handle")} />
            <MenuRow icon={<Wallet color="#6b6b6b" size={16} />} label="Wallet & Signing Mode" onPress={() => go("/wallet")} />
            <MenuRow icon={dark ? <Sun color="#ffb829" size={16} /> : <Moon color="#6b6b6b" size={16} />} label={dark ? "Light mode" : "Dark mode (Dala Void)"} onPress={() => { toggle(); setOpen(false); }} />
            <View className="border-t border-border pt-1">
              <MenuRow icon={<LogOut color="#6b6b6b" size={16} />} label="Sign out / Onboarding" onPress={() => { setOpen(false); onSignOut(); }} />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function MenuRow({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="min-h-11 flex-row items-center gap-3 rounded-lg px-3">
      {icon}
      <Text className="text-sm text-ink">{label}</Text>
    </Pressable>
  );
}
