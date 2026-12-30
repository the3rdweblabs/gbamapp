import { ScrollView, Text, View } from "react-native";
import { Smartphone } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { Muted } from "@/components/ui";
import { usePrivy } from "@privy-io/expo";

export default function BillsScreen() {
  const { logout } = usePrivy();
  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 16 }}>
        <Text className="text-[32px] tracking-tight text-ink">Airtime & Bills</Text>
        <Muted>Pay for airtime, data, and bills from your stablecoin balance.</Muted>
        <View className="flex-row items-start gap-4 rounded-xl bg-surface p-6">
          <View className="h-12 w-12 items-center justify-center rounded-lg bg-electric-iris/10">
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
