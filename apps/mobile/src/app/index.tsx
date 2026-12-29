import { Redirect } from "expo-router";
import { usePrivy } from "@privy-io/expo";
import { ActivityIndicator, View } from "react-native";
import { colors } from "@gbam/theme";

export default function IndexScreen() {
  const { isReady, user } = usePrivy();
  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas }}>
        <ActivityIndicator color={colors.electricIris} />
      </View>
    );
  }
  return <Redirect href={user ? "/home" : "/sign-in"} />;
}
