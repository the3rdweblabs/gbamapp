/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        canvas: "#f6f6f6",
        surface: "#ffffff",
        subtle: "#efefef",
        ink: "#0a0a0a",
        "ash-gray": "#6b6b6b",
        "silver-mist": "#8e8e93",
        border: "#e6e6e8",
        "electric-iris": "#8052ff",
        "electric-iris-hover": "#6c3ef0",
        "saffron-spark": "#ffb829",
        "deep-verdant": "#15846e",
        "saffron-text": "#8f5c00",
      },
      borderRadius: {
        md: "12px",
        lg: "16px",
        xl: "24px",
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
