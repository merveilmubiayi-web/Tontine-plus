import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}", "./public/**/*.js"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "Arial", "sans-serif"] },
      colors: { emerald: { 850: "#064e3b", 950: "#022c22" }, gold: { 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706" } },
    },
  },
  plugins: [],
};

export default config;
