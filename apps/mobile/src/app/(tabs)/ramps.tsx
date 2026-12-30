import { ScrollView, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { Muted, PrimaryButton, Title } from "@/components/ui";

function RampCard({ title, detail, action }: { title: string; detail: string; action?: string }) {
  return (
    <View className="gap-4 rounded-xl bg-surface p-6">
      <View className="flex-row items-start justify-between">
        <Text className="text-base font-medium text-ink">{title}</Text>
        <ChevronRight color="#8e8e93" size={16} />
      </View>
      <Muted>{detail}</Muted>
      {action ? <PrimaryButton label={action} onPress={() => undefined} disabled /> : null}
    </View>
  );
}

export default function RampsScreen() {
  return (
    <View className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32, gap: 16 }}>
        <Title>Add money & cash out</Title>
        <Muted>Pay in naira by bank transfer or bring in dollars from any wallet, and cash out at a live rate.</Muted>
        <Text className="mt-2 text-xl text-ink">Add money</Text>
        <Muted>Receive USDC, USDG, or cNGN on Solana. Naira bank deposits are coming soon. Transfers are gasless, with fees sponsored through Privy.</Muted>
        <RampCard title="Naira bank transfer" detail="Coming soon. You can still receive USDC or USDG on Solana." action="Coming soon" />
        <RampCard title="Deposit from another chain" detail="Coming soon. CCTP and NEAR Intents are not connected yet." />
        <Text className="mt-2 text-xl text-ink">Cash out</Text>
        <RampCard title="Nigerian bank account" detail="Bank cash-outs are coming soon. Stablecoin settlement and the bank payout service are not connected yet." action="Cash out coming soon" />
        <RampCard title="Scan or pay NQR" detail="Coming soon. NQR merchant payments are not connected yet." />
      </ScrollView>
    </View>
  );
}
