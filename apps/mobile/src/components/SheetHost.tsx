import type { ReactNode } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HandleSheet } from "@/app/handle";
import { ReceiveSheet } from "@/app/receive";
import { SendSheet } from "@/app/send";
import { WalletSheet } from "@/app/wallet";
import { AddMoneySheet } from "@/components/AddMoneySheet";
import { AssistantSheet } from "@/components/AssistantSheet";
import { useSheets } from "@/lib/sheets";
import { useThemeMode } from "@/lib/theme";

export function SheetOverlay({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 justify-end bg-black/40"
      style={{ paddingTop: insets.top + 12, paddingBottom: Math.max(12, insets.bottom), paddingHorizontal: 12 }}
    >
      {onClose ? <Pressable className="absolute inset-0" onPress={onClose} /> : null}
      {children}
    </View>
  );
}

export function SheetHost() {
  const { sheet, closeSheet } = useSheets();
  const { dark } = useThemeMode();
  if (!sheet) return null;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={closeSheet}>
      <View className={`flex-1 ${dark ? "dark" : ""}`}>
        <SheetOverlay onClose={closeSheet}>
          {sheet.name === "send" ? <SendSheet recipient={sheet.recipient} onClose={closeSheet} /> : null}
          {sheet.name === "receive" ? <ReceiveSheet onClose={closeSheet} /> : null}
          {sheet.name === "handle" ? <HandleSheet onClose={closeSheet} /> : null}
          {sheet.name === "wallet" ? <WalletSheet onClose={closeSheet} /> : null}
          {sheet.name === "add" ? <AddMoneySheet onClose={closeSheet} /> : null}
          {sheet.name === "assistant" ? <AssistantSheet onClose={closeSheet} /> : null}
        </SheetOverlay>
      </View>
    </Modal>
  );
}
