import type { Config } from "tailwindcss";

// Design tokens sampled from the Figma export (pages.pdf)
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#102c46", // headings, dark buttons
        brand: { DEFAULT: "#008a73", dark: "#00705e", light: "#e1f4ee" }, // primary teal
        leaf: { DEFAULT: "#3ca653", light: "#92d988" }, // search button, hero highlight
        mint: { DEFAULT: "#effaf6", deep: "#ddf3eb" }, // side panels, sidebar
        line: "#e4ecf2", // card borders
        muted: "#61758d", // secondary text
        page: "#fbfdfe", // page background
        sky: { tag: "#ddefff", ink: "#1f5fa6" }, // blue tags / info
      },
      fontFamily: {
        sans: ['"Inter Variable"', '"Noto Sans Bengali"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,44,70,0.04), 0 1px 3px rgba(16,44,70,0.04)",
        pop: "0 8px 24px rgba(16,44,70,0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
