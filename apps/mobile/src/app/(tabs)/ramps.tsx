import { ScrollView, Text, View } from "react-native";
import { colors, spacing } from "@gbam/theme";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";

export default function RampsScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 40, gap: spacing.lg }}>
        <Title>Add money & cash out</Title>
        <Muted>Receive USDC, USDG, or cNGN on Solana. Naira bank deposits are coming soon. Transfers are gasless.</Muted>
        <Card>
          <Text style={{ color: colors.ink, fontWeight: "600" }}>Naira bank transfer</Text>
          <Muted>Coming soon. Naira bank deposits are coming soon. You can still receive USDC or USDG on Solana.</Muted>
          <PrimaryButton label="Coming soon" onPress={() => undefined} disabled />
        </Card>
        <Card>
          <Text style={{ color: colors.ink, fontWeight: "600" }}>Deposit from another chain</Text>
          <Muted>Coming soon. CCTP and NEAR Intents are not connected yet.</Muted>
        </Card>
        <Card>
          <Text style={{ color: colors.ink, fontWeight: "600" }}>Nigerian bank account</Text>
          <Muted>Bank cash-outs are coming soon. Stablecoin settlement and the bank payout service are not connected yet.</Muted>
          <PrimaryButton label="Cash out coming soon" onPress={() => undefined} disabled />
        </Card>
        <Card>
          <Text style={{ color: colors.ink, fontWeight: "600" }}>Scan or pay NQR</Text>
          <Muted>Coming soon. NQR merchant payments are not connected yet.</Muted>
        </Card>
        <View />
      </ScrollView>
    </Screen>
  );
}
