import { Tabs } from "expo-router";
import { CreditCard, Home, Landmark, Smartphone, Sprout } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeMode } from "@/lib/theme";

export default function TabsLayout() {
  const { dark } = useThemeMode();
  const insets = useSafeAreaInsets();
  const ink = dark ? "#ffffff" : "#0a0a0a";
  const ash = dark ? "#9a9a9a" : "#6b6b6b";
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ink,
        tabBarInactiveTintColor: ash,
        tabBarStyle: {
          backgroundColor: dark ? "#111114" : "#ffffff",
          borderTopColor: dark ? "#232329" : "#e6e6e8",
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color }) => <Home color={color} size={20} /> }} />
      <Tabs.Screen name="ramps" options={{ title: "Add/Out", tabBarIcon: ({ color }) => <Landmark color={color} size={20} /> }} />
      <Tabs.Screen name="bills" options={{ title: "Bills", tabBarIcon: ({ color }) => <Smartphone color={color} size={20} /> }} />
      <Tabs.Screen name="cards" options={{ title: "Cards", tabBarIcon: ({ color }) => <CreditCard color={color} size={20} /> }} />
      <Tabs.Screen name="earn" options={{ title: "Earn", tabBarIcon: ({ color }) => <Sprout color={color} size={20} /> }} />
      <Tabs.Screen name="activity" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
