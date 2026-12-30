import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Platform, View } from "react-native";
import * as SecureStore from "expo-secure-store";

async function writeTheme(value: string) {
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem("gbam-theme", value);
    return;
  }
  await SecureStore.setItemAsync("gbam-theme", value);
}

type ThemeValue = {
  dark: boolean;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeValue>({ dark: false, toggle: () => undefined });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);

  const value = useMemo(
    () => ({
      dark,
      toggle: () => {
        setDark((current) => {
          const next = !current;
          void writeTheme(next ? "dark" : "light");
          return next;
        });
      },
    }),
    [dark]
  );

  return (
    <ThemeContext.Provider value={value}>
      <View className={`flex-1 bg-canvas ${dark ? "dark" : ""}`}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeContext);
}
