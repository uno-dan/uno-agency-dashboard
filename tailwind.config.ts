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
        bg: "#080808",
        "bg-2": "#111111",
        "bg-3": "#181818",
        surface: "#111111",
        border: "#222222",
        "border-2": "#2e2e2e",
        "text-primary": "#f0f0f0",
        muted: "#a0a0a0",
        dim: "#555555",
        accent: "#ff5c1a",
        "accent-light": "#ff7a3d",
        positive: "#34d399",
        negative: "#ef4444",
        warning: "#f59e0b",
        dan: "#60a5fa",
        ethan: "#a78bfa",
        bailey: "#f472b6",
      },
      fontFamily: {
        sans: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "Space Grotesk", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "12px",
        lg: "12px",
        xl: "20px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
