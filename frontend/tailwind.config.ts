import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f0f4ff",
          100: "#dce6ff",
          400: "#6e8efb",
          500: "#5b79f9",
          600: "#4a65f0",
          700: "#3950d9",
        },
        surface: {
          900: "#0d0f14",
          800: "#13161e",
          700: "#1a1e29",
          600: "#222636",
          500: "#2b3047",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
