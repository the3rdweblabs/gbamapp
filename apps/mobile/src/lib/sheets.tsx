import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type SheetName = "send" | "receive" | "handle" | "wallet" | "add" | "assistant";

type SheetState = {
  name: SheetName;
  recipient?: string;
} | null;

type SheetContextValue = {
  sheet: SheetState;
  openSheet: (name: SheetName, params?: { recipient?: string }) => void;
  closeSheet: () => void;
};

const SheetContext = createContext<SheetContextValue>({
  sheet: null,
  openSheet: () => undefined,
  closeSheet: () => undefined,
});

export function SheetProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetState>(null);
  const openSheet = useCallback((name: SheetName, params?: { recipient?: string }) => {
    setSheet({ name, recipient: params?.recipient });
  }, []);
  const closeSheet = useCallback(() => setSheet(null), []);
  const value = useMemo(() => ({ sheet, openSheet, closeSheet }), [sheet, openSheet, closeSheet]);

  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>;
}

export function useSheets() {
  return useContext(SheetContext);
}

export function useSheetMaxHeight() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const available = height - insets.top - 12 - Math.max(12, insets.bottom);
  return Math.max(280, Math.min(height * 0.92, available));
}
