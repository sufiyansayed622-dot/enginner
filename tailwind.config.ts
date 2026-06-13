import type { Config } from "tailwindcss";

/**
 * Refero design system — Chroma/Night palette.
 * Pure blacks, muted charcoals, slate borders, single accent.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Surfaces
        base: "#0B0B0C", // pure-ish black canvas
        surface: "#121214", // charcoal panels
        elevated: "#161618", // raised cards
        hover: "#1A1A1D", // row/cell hover
        // Borders
        line: "#1F2023", // razor-thin structural border
        "line-strong": "#2A2B2F",
        // Text hierarchy
        primary: "#F4F4F5", // high-contrast off-white
        secondary: "#9CA0A8", // muted zinc for subtitles
        tertiary: "#5C5F66", // deeply dim for timestamps/inactive
        // Accent (Blue Koi) — active/focus/definitive only
        accent: "#3B82F6",
        "accent-soft": "#1D3A66",
      },
      borderRadius: {
        DEFAULT: "6px",
        md: "6px",
        lg: "8px",
      },
      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        "2xs": ["11px", { lineHeight: "16px", letterSpacing: "0.02em" }],
      },
      boxShadow: {
        faint: "0 1px 2px 0 rgba(0,0,0,0.4)",
        drawer: "-12px 0 40px -12px rgba(0,0,0,0.7)",
      },
      keyframes: {
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "slide-in": "slide-in 0.22s cubic-bezier(0.16,1,0.3,1)",
        "fade-in": "fade-in 0.15s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
