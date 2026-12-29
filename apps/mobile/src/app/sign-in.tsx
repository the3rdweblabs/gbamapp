import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useLoginWithEmail, usePrivy } from "@privy-io/expo";
import { Redirect } from "expo-router";
import { colors, radii, spacing } from "@gbam/theme";

export default function SignInScreen() {
  const { user } = usePrivy();
  const { sendCode, loginWithCode, state } = useLoginWithEmail();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Redirect href="/home" />;

  async function onSendCode() {
    setError(null);
    try {
      await sendCode({ email: email.trim() });
      setAwaitingCode(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send a sign-in code.");
    }
  }

  async function onVerify() {
    setError(null);
    try {
      await loginWithCode({ code: code.trim(), email: email.trim() });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not verify that code.");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: spacing.lg, justifyContent: "center" }}>
      <Text style={{ fontSize: 28, color: colors.ink, fontWeight: "600" }}>Sign in to Gbam</Text>
      <Text style={{ marginTop: spacing.sm, color: colors.ashGray, lineHeight: 20 }}>
        Use the same email, Google, or Apple account as the web app. Privy keeps the same embedded Solana wallet and balances.
      </Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor={colors.silverMist}
        style={{
          marginTop: spacing.lg,
          minHeight: 48,
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.md,
          color: colors.ink,
        }}
      />
      {awaitingCode && (
        <TextInput
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          placeholder="Sign-in code"
          placeholderTextColor={colors.silverMist}
          style={{
            marginTop: spacing.sm,
            minHeight: 48,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.md,
            color: colors.ink,
          }}
        />
      )}
      {error && <Text style={{ marginTop: spacing.sm, color: "#b42318" }}>{error}</Text>}
      <Pressable
        onPress={() => void (awaitingCode ? onVerify() : onSendCode())}
        disabled={state.status === "sending-code" || state.status === "submitting-code"}
        style={{
          marginTop: spacing.lg,
          minHeight: 48,
          borderRadius: radii.pill,
          backgroundColor: colors.electricIris,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>{awaitingCode ? "Verify code" : "Send code"}</Text>
      </Pressable>
    </View>
  );
}
