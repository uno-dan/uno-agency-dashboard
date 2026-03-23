import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0d0f14",
        surface: "#161b24",
        border: "#1f2733",
        "text-primary": "#e8eaf0",
        muted: "#5a6478",
        accent: "#f0b429",
        positive: "#34d399",
        negative: "#ef4444",
        warning: "#f59e0b",
        "dan": "#93c5fd",
        "ethan": "#c4b5fd",
        "bailey": "#f9a8d4",
      },
      fontFamily: {
        display: ['"DM Serif Display"', "serif"],
        mono: ['"IBM Plex Mono"', "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
