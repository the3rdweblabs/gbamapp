import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLoginWithEmail, useLoginWithOAuth, usePrivy } from "@privy-io/expo";
import { Redirect } from "expo-router";
import { Logo } from "@/components/Logo";
import { ErrorText, Field } from "@/components/ui";
import { API_URL_CONFIGURED } from "@/lib/env";
import { friendlyError } from "@/lib/errors";

export default function SignInScreen() {
  const { user } = usePrivy();
  const { sendCode, loginWithCode } = useLoginWithEmail();
  const { login } = useLoginWithOAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [open, setOpen] = useState(false);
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
        <Text className="mt-8 text-3xl font-medium tracking-tight text-ink">Sign in to your wallet</Text>
        <Text className="mt-2 text-sm leading-6 text-ash-gray">Continue securely with your email, Google, or Apple account. Privy creates your Solana wallet when you sign in.</Text>
        {!API_URL_CONFIGURED ? <View className="mt-4"><ErrorText>This build is not configured. Set the Gbam API URL and rebuild.</ErrorText></View> : null}
        {error ? <View className="mt-4"><ErrorText>{error}</ErrorText></View> : null}
        {!open ? (
          <Pressable onPress={() => setOpen(true)} className="mt-7 min-h-12 items-center justify-center rounded-pill bg-electric-iris px-5">
            <Text className="text-sm font-semibold text-white">Continue</Text>
          </Pressable>
        ) : (
          <View className="mt-6 gap-3">
            <Field value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" />
            {awaitingCode ? <Field value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="Sign-in code" /> : null}
            <Pressable onPress={() => void onEmail()} className="min-h-12 items-center justify-center rounded-pill bg-electric-iris">
              <Text className="text-sm font-semibold text-white">{awaitingCode ? "Verify code" : "Continue with email"}</Text>
            </Pressable>
            <Pressable onPress={() => void login({ provider: "google" }).catch((cause) => setError(friendlyError(cause, "Google sign-in failed.")))} className="min-h-12 items-center justify-center rounded-pill border border-border bg-surface">
              <Text className="text-sm font-semibold text-ink">Continue with Google</Text>
            </Pressable>
            <Pressable onPress={() => void login({ provider: "apple" }).catch((cause) => setError(friendlyError(cause, "Apple sign-in failed.")))} className="min-h-12 items-center justify-center rounded-pill border border-border bg-surface">
              <Text className="text-sm font-semibold text-ink">Continue with Apple</Text>
            </Pressable>
          </View>
        )}
        <Text className="mt-4 text-center text-xs text-ash-gray">Google · Apple · Email</Text>
      </View>
    </View>
  );
}
