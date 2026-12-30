import { useState } from "react";
import { Text, View } from "react-native";
import { useLoginWithEmail, useLoginWithOAuth, usePrivy } from "@privy-io/expo";
import { Redirect } from "expo-router";
import { Logo } from "@/components/Logo";
import { ErrorText, Field, Muted, PrimaryButton, Title } from "@/components/ui";
import { API_URL_CONFIGURED } from "@/lib/env";
import { friendlyError } from "@/lib/errors";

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
      setError(friendlyError(cause, "Could not sign in."));
    }
  }

  return (
    <View className="flex-1 items-center justify-center bg-canvas px-5">
      <View className="w-full max-w-md rounded-xl border border-border bg-surface p-7">
        <Logo width={102} />
        <View className="mt-8">
          <Title>Sign in to your wallet</Title>
        </View>
        <View className="mt-2">
          <Muted>Continue securely with your email, Google, or Apple account. Privy creates your Solana wallet when you sign in.</Muted>
        </View>
        {!API_URL_CONFIGURED ? (
          <View className="mt-4">
            <ErrorText>This build is not configured. Set the Gbam API URL and rebuild.</ErrorText>
          </View>
        ) : null}
        {error ? (
          <View className="mt-4">
            <ErrorText>{error}</ErrorText>
          </View>
        ) : null}
        <View className="mt-6 gap-3">
          <Field value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" />
          {awaitingCode ? <Field value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="Sign-in code" /> : null}
          <PrimaryButton label={awaitingCode ? "Verify code" : "Continue with email"} onPress={() => void onEmail()} tone="iris" />
          <PrimaryButton
            label="Continue with Google"
            tone="surface"
            onPress={() => void login({ provider: "google" }).catch((cause) => setError(friendlyError(cause, "Google sign-in failed.")))}
          />
          <PrimaryButton
            label="Continue with Apple"
            tone="surface"
            onPress={() => void login({ provider: "apple" }).catch((cause) => setError(friendlyError(cause, "Apple sign-in failed.")))}
          />
        </View>
        <Text className="mt-4 text-center text-xs text-ash-gray">Google · Apple · Email</Text>
      </View>
    </View>
  );
}
