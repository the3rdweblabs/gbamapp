import { Image, View } from "react-native";
import wordmarkBlack from "../../assets/wordmark-black.png";

export function Logo({ width = 120 }: { width?: number }) {
  return (
    <View>
      <Image
        source={wordmarkBlack}
        style={{ width, height: width * 0.33 }}
        resizeMode="contain"
        accessibilityLabel="gbam!"
      />
    </View>
  );
}
