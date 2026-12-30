import { useState } from "react";
import { Text, View } from "react-native";
import { useLoginWithEmail, useLoginWithOAuth, usePrivy } from "@privy-io/expo";
import { Redirect } from "expo-router";
import { colors, spacing } from "@gbam/theme";
import { Logo } from "@/components/Logo";
import { Field, Muted, PrimaryButton, Screen, Title } from "@/components/ui";
import { API_URL_CONFIGURED } from "@/lib/env";

export default function SignInScreen() {
  const { user } = usePrivy();
  const { sendCode, loginWithCode } = useLoginWithEmail();
  const { login } = useLoginWithOAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Redirect href="/" />;

  async function onEmail() {
    setError(null);
    try {
      if (!awaitingCode) {
        await sendCode({ email: email.trim() });
        setAwaitingCode(true);
        return;
      }
      await loginWithCode({ code: code.trim(), email: email.trim() });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in.");
    }
  }

  return (
    <Screen>
      <Logo width={132} />
      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <Title>Sign in to your wallet</Title>
        <Muted>Continue securely with your email, Google, or Apple account. Privy creates your Solana wallet when you sign in.</Muted>
        {!API_URL_CONFIGURED ? (
          <Muted>This build is not configured. Set EXPO_PUBLIC_API_URL to the Gbam web API, then rebuild.</Muted>
        ) : null}
      </View>
      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <Field value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" />
        {awaitingCode ? <Field value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="Sign-in code" /> : null}
        {error ? <Text style={{ color: "#b42318" }}>{error}</Text> : null}
        <PrimaryButton label={awaitingCode ? "Verify code" : "Continue with email"} onPress={() => void onEmail()} />
        <PrimaryButton label="Continue with Google" onPress={() => void login({ provider: "google" }).catch((cause) => setError(cause instanceof Error ? cause.message : "Google sign-in failed."))} />
        <PrimaryButton label="Continue with Apple" onPress={() => void login({ provider: "apple" }).catch((cause) => setError(cause instanceof Error ? cause.message : "Apple sign-in failed."))} />
        <Text style={{ textAlign: "center", color: colors.ashGray, fontSize: 12 }}>Google · Apple · Email</Text>
      </View>
    </Screen>
  );
}
