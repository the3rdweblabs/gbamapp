import { useThemeMode } from "@/lib/theme";

export function usePalette() {
  const { dark } = useThemeMode();
  return {
    dark,
    ink: dark ? "#ffffff" : "#0a0a0a",
    ash: dark ? "#9a9a9a" : "#6b6b6b",
    mist: dark ? "#bdbdbd" : "#8e8e93",
    canvas: dark ? "#000000" : "#f6f6f6",
    onInk: dark ? "#0a0a0a" : "#f6f6f6",
  };
}
