import { Text, View } from "react-native";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { Card, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useWalletSession } from "@/lib/wallet-session";

export default function SettingsScreen() {
  const { logout, user } = usePrivy();
  const { walletData, session, solanaAddress } = useWalletSession();
  const wallet = walletData?.wallet ?? session?.wallet;
  const address = wallet?.address ?? solanaAddress;

  return (
    <Screen>
      <Title>Wallet and sign-in</Title>
      <View className="mt-6 gap-4">
        <Card>
          <Muted>Privy account</Muted>
          <Text className="text-sm text-ink">{user?.id ?? "Signed in"}</Text>
        </Card>
        <Card>
          <Muted>Solana wallet</Muted>
          <Text className="text-sm text-ink">{address ?? "Creating wallet..."}</Text>
          {address ? <PrimaryButton label="Copy address" onPress={() => void Clipboard.setStringAsync(address)} /> : null}
        </Card>
        <Card>
          <Muted>gbam! handle</Muted>
          <Text className="text-sm text-ink">{wallet?.publicHandle ?? wallet?.handle ?? "Not set"}</Text>
          <Muted>Transfers are gasless. Fees are sponsored through Privy.</Muted>
        </Card>
        <PrimaryButton label="Sign out" onPress={() => void logout()} />
      </View>
    </Screen>
  );
}
