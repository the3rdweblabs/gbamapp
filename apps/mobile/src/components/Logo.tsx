import { Image, View } from "react-native";
import wordmarkBlack from "../../assets/wordmark-tight-black.png";
import wordmarkWhite from "../../assets/wordmark-tight-white.png";
import { useThemeMode } from "@/lib/theme";

export function Logo({ width = 108 }: { width?: number }) {
  const { dark } = useThemeMode();
  return (
    <View>
      <Image
        source={dark ? wordmarkWhite : wordmarkBlack}
        style={{ width, height: width / 3.38 }}
        resizeMode="contain"
        accessibilityLabel="gbam!"
      />
    </View>
  );
}
