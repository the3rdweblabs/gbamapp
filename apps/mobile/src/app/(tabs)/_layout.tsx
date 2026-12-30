import { Tabs, useRouter } from "expo-router";
import { CreditCard, Gift, Home, QrCode, Smartphone, Sprout } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePalette } from "@/lib/colors";

const TABS = [
  { name: "index", label: "Home", Icon: Home },
  { name: "bills", label: "Bills", Icon: Smartphone },
  { name: "cards", label: "Cards", Icon: CreditCard },
  { name: "earn", label: "Earn", Icon: Sprout },
  { name: "rewards", label: "Rewards", Icon: Gift },
] as const;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const palette = usePalette();

  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}
      tabBar={({ state }) => {
        const current = state.routes[state.index]?.name;
        const hide = current === "settings" || current === "activity" || current === "ramps" || current === "deposit";
        if (hide) return null;
        return (
          <View className="absolute left-0 right-0 flex-row items-center gap-2 px-3" style={{ bottom: Math.max(12, insets.bottom) }}>
            <View className="min-h-16 flex-1 flex-row items-center rounded-pill bg-surface px-1" style={{ shadowColor: "#1a1228", shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 }}>
              {TABS.map(({ name, label, Icon }) => {
                const active = current === name;
                return (
                  <Pressable key={name} onPress={() => router.replace(name === "index" ? "/(tabs)" : (`/(tabs)/${name}` as never))} className="min-h-12 flex-1 items-center justify-center">
                    <Icon color={active ? palette.iris : palette.ash} size={16} />
                    <Text className="text-[10px] font-medium" style={{ color: active ? palette.iris : palette.ash }}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={() => router.push("/scan")} accessibilityLabel="Scan to pay" className="h-14 w-14 items-center justify-center rounded-[20px] bg-electric-iris">
              <QrCode color="#ffffff" size={20} />
            </Pressable>
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="bills" />
      <Tabs.Screen name="cards" />
      <Tabs.Screen name="earn" />
      <Tabs.Screen name="rewards" />
      <Tabs.Screen name="activity" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="ramps" options={{ href: null }} />
      <Tabs.Screen name="deposit" options={{ href: null }} />
    </Tabs>
  );
}
