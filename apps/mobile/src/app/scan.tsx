import { useState } from "react";
import { Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "@gbam/theme";
import { Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { useSheets } from "@/lib/sheets";

function recipientFromScan(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("solana:")) {
    return trimmed.slice("solana:".length).split("?")[0] ?? trimmed;
  }
  return trimmed;
}

export default function ScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { openSheet } = useSheets();
  const [permission, requestPermission] = useCameraPermissions();
  const [locked, setLocked] = useState(false);

  if (!permission) {
    return (
      <Screen>
        <Title>Scan QR</Title>
        <Muted>Checking camera permission.</Muted>
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen>
        <Title>Scan to pay</Title>
        <Muted>Camera access is needed to scan a Solana Pay QR code. You can also go back and paste a handle from Send.</Muted>
        <PrimaryButton label="Allow camera" onPress={() => void requestPermission()} />
        <PrimaryButton label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.ink, paddingTop: insets.top }}>
      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={({ data }) => {
          if (locked) return;
          setLocked(true);
          openSheet("send", { recipient: recipientFromScan(data) });
          router.back();
        }}
      />
      <View style={{ padding: spacing.lg, paddingBottom: spacing.lg + insets.bottom, backgroundColor: colors.canvas }}>
        <Text style={{ color: colors.ink, marginBottom: spacing.sm }}>Scan a Solana Pay QR or wallet address.</Text>
        <PrimaryButton label="Cancel" onPress={() => router.back()} />
      </View>
    </View>
  );
}
