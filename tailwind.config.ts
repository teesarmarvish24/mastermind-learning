import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0A1533",
          950: "#030B20",
          900: "#0A1533",
          850: "#0E1C42",
          800: "#142656",
          700: "#263C78",
          600: "#3A5496",
          500: "#5873B4",
          400: "#8197CB",
          300: "#A9B8DC",
          200: "#CFD8EC",
          100: "#E6EBF6",
          50: "#F4F6FB",
        },
        flame: "#F0592A",
        accent: "#B8400F",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(22px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(10,22,38,0.08), 0 8px 30px -8px rgba(16,48,78,0.18)" },
          "50%": { boxShadow: "0 0 0 1px rgba(10,22,38,0.1), 0 14px 44px -8px rgba(16,48,78,0.32)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.7s cubic-bezier(.16,.8,.3,1) both",
        fadeIn: "fadeIn 0.5s ease both",
        glowPulse: "glowPulse 4s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
