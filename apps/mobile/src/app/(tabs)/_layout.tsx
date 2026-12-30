import { Tabs } from "expo-router";
import { Home, Landmark, Receipt, Settings } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0a0a0a",
        tabBarInactiveTintColor: "#6b6b6b",
        tabBarStyle: { backgroundColor: "#ffffff", borderTopColor: "#e6e6e8", height: 64 },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color }) => <Home color={color} size={20} /> }} />
      <Tabs.Screen name="activity" options={{ title: "Activity", tabBarIcon: ({ color }) => <Receipt color={color} size={20} /> }} />
      <Tabs.Screen name="ramps" options={{ title: "Add/Out", tabBarIcon: ({ color }) => <Landmark color={color} size={20} /> }} />
      <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: ({ color }) => <Settings color={color} size={20} /> }} />
    </Tabs>
  );
}
