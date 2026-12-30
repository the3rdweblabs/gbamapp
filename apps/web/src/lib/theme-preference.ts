export type ThemePreference = "system" | "light" | "dark";

export function readThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const value = window.localStorage.getItem("gbam-theme");
  if (value === "light" || value === "dark" || value === "system") return value;
  return "system";
}

export function resolveDark(preference: ThemePreference): boolean {
  if (preference === "dark") return true;
  if (preference === "light") return false;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyThemePreference(preference: ThemePreference) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("gbam-theme", preference);
  document.documentElement.classList.toggle("dark", resolveDark(preference));
}
