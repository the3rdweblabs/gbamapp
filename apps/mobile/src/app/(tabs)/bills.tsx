import { ScrollView, Text, View } from "react-native";
import { Smartphone } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { usePrivy } from "@privy-io/expo";

export default function BillsScreen() {
  const { logout } = usePrivy();
  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }}>
        <View>
          <Text className="text-ink" style={{ fontSize: 32, lineHeight: 48, letterSpacing: -0.96 }}>Airtime & Bills</Text>
          <Text className="mt-1 text-sm text-ash-gray" style={{ lineHeight: 20 }}>Pay for airtime, data, and bills from your stablecoin balance.</Text>
        </View>
        <View className="flex-row items-start gap-4 rounded-xl bg-surface p-6" style={{ shadowColor: "#000", shadowOpacity: 0.045, shadowRadius: 16, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
          <View className="h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(128,82,255,0.10)" }}>
            <Smartphone color="#8052ff" size={20} />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="self-start rounded-pill bg-subtle px-3 py-1 text-xs font-medium text-ash-gray">Coming soon</Text>
            <Text className="mt-3 text-lg font-medium text-ink">Airtime & Bills</Text>
            <Text className="mt-1.5 text-sm leading-6 text-ash-gray">
              Pay for airtime, data, and utility bills from your USDC or USDG balance. This feature is not available yet, and no payment will be taken.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
