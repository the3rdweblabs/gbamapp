import type { ReactNode } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";

export function Screen({ children }: { children: ReactNode }) {
  return <View className="flex-1 bg-canvas px-5 pt-14">{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text className="font-medium text-[32px] tracking-tight text-ink">{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text className="text-sm leading-5 text-ash-gray">{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  return <View className="gap-2 rounded-xl bg-surface p-5">{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  tone = "ink",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: "ink" | "iris" | "surface";
}) {
  const background = disabled ? "bg-silver-mist" : tone === "iris" ? "bg-electric-iris" : tone === "surface" ? "bg-surface" : "bg-ink";
  const text = tone === "surface" && !disabled ? "text-ink" : "text-white";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`min-h-12 items-center justify-center rounded-pill px-5 ${background}`}
    >
      <Text className={`text-sm font-semibold ${text}`}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#8e8e93"
      {...props}
      className="min-h-12 rounded-lg border border-border bg-surface px-4 text-sm text-ink"
    />
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <Text className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{children}</Text>;
}
