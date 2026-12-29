import { Text, View } from "react-native";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { colors, spacing } from "@gbam/theme";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function SettingsScreen() {
  const { logout, user } = usePrivy();
  const { walletData } = useWalletSession();
  const wallet = walletData?.wallet;

  return (
    <Screen>
      <Title>Wallet and sign-in</Title>
      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        <Card>
          <Muted>Privy account</Muted>
          <Text style={{ color: colors.ink }}>{user?.id ?? "Signed in"}</Text>
        </Card>
        <Card>
          <Muted>Solana wallet</Muted>
          <Text style={{ color: colors.ink }}>{wallet?.address ?? "Unavailable"}</Text>
          {wallet?.address ? (
            <PrimaryButton label="Copy address" onPress={() => void Clipboard.setStringAsync(wallet.address)} />
          ) : null}
        </Card>
        <Card>
          <Muted>gbam! handle</Muted>
          <Text style={{ color: colors.ink }}>{wallet?.publicHandle ?? wallet?.handle ?? "Not set"}</Text>
          <Muted>Transfers are gasless. Fees are sponsored through Privy.</Muted>
        </Card>
        <PrimaryButton label="Sign out" onPress={() => void logout()} />
      </View>
    </Screen>
  );
}
