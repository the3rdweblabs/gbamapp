import { Image, View } from "react-native";
import wordmarkBlack from "../../assets/wordmark-tight-black.png";

export function Logo({ width = 108 }: { width?: number }) {
  return (
    <View>
      <Image
        source={wordmarkBlack}
        style={{ width, height: width / 3.38 }}
        resizeMode="contain"
        accessibilityLabel="gbam!"
      />
    </View>
  );
}
