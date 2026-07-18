import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0b0d0a",
          900: "#12140f",
          800: "#1a1d16",
          700: "#252921",
          600: "#3a4030",
        },
        signal: {
          DEFAULT: "#ff6a13", // ISAC orange
          dim: "#c4530e",
        },
        core: "#e7e0c9",
        red: "#e0483e",
        blue: "#3ea1e0",
      },
      fontFamily: {
        display: ["'Rajdhani'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      fontWeight: {
        "600": "600",
        "700": "700",
      },
    },
  },
  plugins: [],
};
export default config;
