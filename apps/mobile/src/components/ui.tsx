import type { ReactNode } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, radii, spacing } from "@gbam/theme";

export function Screen({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: colors.canvas, paddingHorizontal: spacing.lg, paddingTop: 56 }}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={{ fontSize: 32, color: colors.ink, fontWeight: "500", letterSpacing: -0.6 }}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={{ color: colors.ashGray, fontSize: 14, lineHeight: 20 }}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg, gap: spacing.sm }}>
      {children}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        minHeight: 48,
        borderRadius: radii.pill,
        backgroundColor: disabled ? colors.silverMist : colors.ink,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
      }}
    >
      <Text style={{ color: colors.canvas, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.silverMist}
      {...props}
      style={[
        {
          minHeight: 48,
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.md,
          color: colors.ink,
        },
        props.style,
      ]}
    />
  );
}
