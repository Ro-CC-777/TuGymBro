import type { Config } from "tailwindcss";

// Tokens del design system "Clinical Excellence" (DESIGN.md)
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f5f9fc",
        surface: "#f5f9fc",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#edf4f8",
        "surface-container": "#e4edf3",
        "surface-container-high": "#dce8f0",
        "on-surface": "#181c21",
        "on-surface-variant": "#404751",
        outline: "#717783",
        "outline-variant": "#c0c7d3",
        primary: "#023047",
        "primary-container": "#219ebc",
        "on-primary": "#ffffff",
        "primary-fixed": "#d6edf7",
        "brand-navy": "#023047",
        "brand-teal": "#219ebc",
        "brand-sky": "#8ecae6",
        "brand-amber": "#ffb703",
        "brand-orange": "#fb8500",
        "brand-ink": "#102d4b",     // fondo exacto del logo
        garnet: "#800020",          // emergencias y alertas críticas
        tertiary: "#ffb703",
        "garnet-tint": "#fbe9ed",
        sand: "#b9d9e8",            // bordes de tarjetas
        error: "#ba1a1a",
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      borderRadius: { DEFAULT: "0.5rem", lg: "1rem", xl: "1.5rem" },
      boxShadow: {
        card: "0px 4px 12px rgba(0,0,0,0.03)",
        modal: "0px 12px 32px rgba(0,0,0,0.08)",
      },
      spacing: { gutter: "24px" },
    },
  },
  plugins: [],
};
export default config;
