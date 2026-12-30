/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        subtle: "var(--color-subtle)",
        ink: "var(--color-ink)",
        "ash-gray": "var(--color-ash-gray)",
        "silver-mist": "var(--color-silver-mist)",
        border: "var(--color-border)",
        "electric-iris": "var(--color-electric-iris)",
        "electric-iris-hover": "var(--color-electric-iris-hover)",
        "saffron-spark": "var(--color-saffron-spark)",
        "deep-verdant": "var(--color-deep-verdant)",
        "saffron-text": "var(--color-saffron-text)",
      },
      borderRadius: {
        sm: "10px",
        md: "14px",
        lg: "20px",
        xl: "28px",
        pill: "999px",
      },
      fontFamily: {
        sans: ["PlusJakartaSans_400Regular"],
        medium: ["PlusJakartaSans_500Medium"],
        semibold: ["PlusJakartaSans_600SemiBold"],
        mono: ["JetBrainsMono_400Regular"],
      },
    },
  },
  plugins: [],
};
