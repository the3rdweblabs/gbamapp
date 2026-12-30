import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, Share, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import * as Clipboard from "expo-clipboard";
import { readPref, writePref } from "@/lib/prefs";
import { Share2 } from "lucide-react-native";
import { shortAddress } from "@gbam/core";
import { usePalette } from "@/lib/colors";
import { AppHeader } from "@/components/AppHeader";
import { useSheets } from "@/lib/sheets";
import { useThemeMode } from "@/lib/theme";
import { useWalletSession } from "@/lib/wallet-session";

const COUNTRIES = ["Nigeria", "Ghana", "Kenya", "South Africa", "United Kingdom", "United States", "Canada"];
const CURRENCIES = ["NGN", "USD", "GHS", "KES"];

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = usePrivy();
  const { openSheet } = useSheets();
  const { preference, setPreference } = useThemeMode();
  const { walletData, session, solanaAddress } = useWalletSession();
  const palette = usePalette();
  const wallet = walletData?.wallet ?? session?.wallet;
  const handle = wallet?.publicHandle ?? wallet?.handle ?? "gbam";
  const address = wallet?.address ?? solanaAddress ?? "";
  const [country, setCountry] = useState("Nigeria");
  const [currency, setCurrency] = useState("NGN");
  const [picker, setPicker] = useState<"country" | "currency" | "appearance" | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    void readPref("gbam-country").then((value) => { if (value) setCountry(value); });
    void readPref("gbam-currency").then((value) => { if (value) setCurrency(value); });
  }, []);

  const options = picker === "country" ? COUNTRIES : picker === "currency" ? CURRENCIES : ["system", "light", "dark"];
  const filtered = options.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

  function Row({ label, value, onPress }: { label: string; value?: string; onPress?: () => void }) {
    return (
      <Pressable onPress={onPress} className="min-h-14 flex-row items-center justify-between gap-3 px-4">
        <Text className="text-sm text-ink">{label}</Text>
        <Text className="max-w-[46%] text-right text-sm text-ash-gray" numberOfLines={1}>{value}</Text>
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      <AppHeader onSignOut={() => void logout()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 18 }}>
        <Text className="text-ink" style={{ fontSize: 30, letterSpacing: -0.9 }}>Settings</Text>
        <View className="items-center rounded-[28px] bg-surface p-5">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-electric-iris">
            <Text className="text-lg font-semibold text-white">{handle.slice(0, 2).toUpperCase()}</Text>
          </View>
          <Text className="mt-3 text-lg font-medium text-ink">{wallet?.displayName || handle}</Text>
          <Pressable onPress={() => void Share.share({ message: `https://gbamapp.vercel.app/?pay=${encodeURIComponent(handle)}` })} className="mt-3 flex-row items-center gap-2 rounded-pill bg-subtle px-4 py-2">
            <Text className="text-sm font-medium text-ink">{handle}</Text>
            <Share2 color={palette.ink} size={14} />
          </Pressable>
        </View>

        <View>
          <Text className="mb-2 px-1 text-xs font-medium text-ash-gray">Account</Text>
          <View className="overflow-hidden rounded-[24px] bg-surface">
            <Row label="Email" value={wallet?.email || "Not linked"} />
            <Row label="Handle" value={handle} onPress={() => openSheet("handle")} />
            <Row label="Country" value={country} onPress={() => { setQuery(""); setPicker("country"); }} />
            <Row label="Payment requests" value="Open" onPress={() => router.push("/(tabs)/earn")} />
            <Row label="Wallet address" value={address ? shortAddress(address, 4) : "Pending"} onPress={() => { if (address) void Clipboard.setStringAsync(address); }} />
            <Row label="View on Solana Explorer" value="Open" onPress={() => { if (address) void Linking.openURL(`https://explorer.solana.com/address/${address}?cluster=devnet`); }} />
            <Row label="Wallet and signing" value="Open" onPress={() => openSheet("wallet")} />
          </View>
        </View>

        <View>
          <Text className="mb-2 px-1 text-xs font-medium text-ash-gray">Security</Text>
          <View className="overflow-hidden rounded-[24px] bg-surface">
            <Row label="App PIN" value="Set on this device" onPress={() => Alert.alert("App PIN", "PIN lock is stored on this device in a later build. Payments still need your confirmation.")} />
            <Row label="Auto-lock" value="Immediately" />
            <Row label="Biometrics" value="Required for payments" />
          </View>
          <Text className="mt-2 px-1 text-xs text-ash-gray">Device biometrics are a preview until the phone lock is wired.</Text>
        </View>

        <View>
          <Text className="mb-2 px-1 text-xs font-medium text-ash-gray">Preferences</Text>
          <View className="overflow-hidden rounded-[24px] bg-surface">
            <Row label="Display currency" value={currency} onPress={() => { setQuery(""); setPicker("currency"); }} />
            <Row label="Appearance" value={preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light"} onPress={() => { setQuery(""); setPicker("appearance"); }} />
            <Row label="Currency pockets" value="USDC, USDG, cNGN" />
          </View>
        </View>

        <View>
          <Text className="mb-2 px-1 text-xs font-medium text-ash-gray">Invite</Text>
          <View className="overflow-hidden rounded-[24px] bg-surface">
            <Row label="Share gbam!" value="Share" onPress={() => void Share.share({ message: "https://gbamapp.vercel.app" })} />
          </View>
        </View>

        <View>
          <Text className="mb-2 px-1 text-xs font-medium text-ash-gray">Support</Text>
          <View className="overflow-hidden rounded-[24px] bg-surface">
            <Row label="Help" value="Open" onPress={() => void Linking.openURL("https://gbamapp.vercel.app")} />
            <Row label="Privacy" value="Read" onPress={() => void Linking.openURL("https://gbamapp.vercel.app")} />
            <Row label="Terms" value="Read" onPress={() => void Linking.openURL("https://gbamapp.vercel.app")} />
          </View>
        </View>

        <Pressable onPress={() => void logout()} className="min-h-12 items-center justify-center rounded-pill bg-surface">
          <Text className="text-sm font-medium text-ink">Sign out</Text>
        </Pressable>
        <Pressable onPress={() => Alert.alert("Delete account", "Account deletion is not available yet. Sign out if you want to leave this session.")} className="min-h-12 items-center justify-center">
          <Text className="text-sm font-medium text-red-700">Delete account</Text>
        </Pressable>
        <Text className="text-center text-xs text-ash-gray">gbam! version 0.1.0</Text>
      </ScrollView>

      {picker ? (
        <View className="absolute inset-0 justify-end bg-black/40 px-3 pb-4">
          <Pressable className="absolute inset-0" onPress={() => setPicker(null)} />
          <View className="rounded-[28px] bg-surface p-5">
            <Text className="text-lg font-medium text-ink">{picker === "country" ? "Country" : picker === "currency" ? "Display currency" : "Appearance"}</Text>
            <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor="#7a728c" className="mt-3 min-h-12 rounded-2xl border border-border bg-canvas px-4 text-sm text-ink" />
            {filtered.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  if (picker === "country") { setCountry(item); void writePref("gbam-country", item); }
                  if (picker === "currency") { setCurrency(item); void writePref("gbam-currency", item); }
                  if (picker === "appearance") setPreference(item as "system" | "light" | "dark");
                  setPicker(null);
                }}
                className="min-h-12 justify-center"
              >
                <Text className="text-sm text-ink">{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
