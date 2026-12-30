import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSheets } from "@/lib/sheets";
import { usePalette } from "@/lib/colors";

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
  const palette = usePalette();
  const { openSheet } = useSheets();
  const [permission, requestPermission] = useCameraPermissions();
  const [locked, setLocked] = useState(false);
  const [pasted, setPasted] = useState("");

  function pay(value: string) {
    const recipient = recipientFromScan(value);
    if (!recipient) return;
    openSheet("send", { recipient });
    router.back();
  }

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16, paddingHorizontal: 20 }}>
      <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>Scan to pay</Text>
      <Text className="mt-2 text-sm leading-6 text-ash-gray">
        {permission?.granted ? "Point the camera at a Solana Pay QR, or paste a handle or address." : "Camera scan needs permission. You can paste a handle or address instead."}
      </Text>
      {permission?.granted ? (
        <View className="mt-4 h-64 overflow-hidden rounded-[28px] bg-ink">
          <CameraView
            style={{ flex: 1 }}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={({ data }) => {
              if (locked) return;
              setLocked(true);
              pay(data);
            }}
          />
        </View>
      ) : (
        <Pressable onPress={() => void requestPermission()} className="mt-4 min-h-12 items-center justify-center rounded-pill bg-electric-iris">
          <Text className="text-sm font-semibold text-white">Allow camera</Text>
        </Pressable>
      )}
      <TextInput
        value={pasted}
        onChangeText={setPasted}
        placeholder="name@gbam.sol or address"
        placeholderTextColor={palette.ash}
        className="mt-3 min-h-12 rounded-2xl border border-border bg-surface px-4 text-sm text-ink"
      />
      <Pressable onPress={() => pay(pasted)} className="mt-3 min-h-12 items-center justify-center rounded-pill bg-subtle">
        <Text className="text-sm font-medium text-ink">Continue</Text>
      </Pressable>
      <Pressable onPress={() => router.back()} className="mt-3 min-h-12 items-center justify-center">
        <Text className="text-sm text-ash-gray">Back</Text>
      </Pressable>
    </View>
  );
}
