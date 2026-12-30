import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Appearance, Platform, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import type { ThemePreference } from "@gbam/theme";

async function readTheme(): Promise<ThemePreference> {
  try {
    const value = Platform.OS === "web" ? globalThis.localStorage?.getItem("gbam-theme") : await SecureStore.getItemAsync("gbam-theme");
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {
    // Keep the system setting when storage is unavailable.
  }
  return "system";
}

async function writeTheme(value: ThemePreference) {
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem("gbam-theme", value);
    return;
  }
  await SecureStore.setItemAsync("gbam-theme", value);
}

type ThemeValue = {
  dark: boolean;
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeValue>({
  dark: false,
  preference: "system",
  setPreference: () => undefined,
  toggle: () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(Appearance.getColorScheme() === "dark");

  useEffect(() => {
    void readTheme().then(setPreferenceState);
    const sub = Appearance.addChangeListener(({ colorScheme }) => setSystemDark(colorScheme === "dark"));
    return () => sub.remove();
  }, []);

  const dark = preference === "system" ? systemDark : preference === "dark";

  const value = useMemo(
    () => ({
      dark,
      preference,
      setPreference: (next: ThemePreference) => {
        setPreferenceState(next);
        void writeTheme(next);
      },
      toggle: () => {
        const next: ThemePreference = dark ? "light" : "dark";
        setPreferenceState(next);
        void writeTheme(next);
      },
    }),
    [dark, preference]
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
