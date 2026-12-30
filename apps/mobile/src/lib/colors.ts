import { darkColors, lightColors } from "@gbam/theme";
import { useThemeMode } from "@/lib/theme";

export function usePalette() {
  const { dark } = useThemeMode();
  const palette = dark ? darkColors : lightColors;
  return {
    dark,
    ink: palette.ink,
    ash: palette.ashGray,
    mist: palette.silverMist,
    canvas: palette.canvas,
    surface: palette.surface,
    subtle: palette.subtle,
    border: palette.border,
    iris: palette.electricIris,
    onInk: palette.canvas,
    onAccent: palette.onAccent,
  };
}
