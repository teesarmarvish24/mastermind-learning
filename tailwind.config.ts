import type { Config } from "tailwindcss";

/** “navy” is the main colour of whichever organisation the page belongs to. The values are in globals.css. */
const shade = (n: number) => `rgb(var(--navy-${n}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: shade(900), 950: shade(950), 900: shade(900), 800: shade(800), 700: shade(700), 600: shade(600), 500: shade(500), 400: shade(400), 300: shade(300), 200: shade(200), 100: shade(100), 50: shade(50) },
        flame: "rgb(var(--flame-rgb) / <alpha-value>)",
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
      },
      borderRadius: { md: "var(--round)", lg: "var(--round-field)", xl: "var(--round-panel)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
