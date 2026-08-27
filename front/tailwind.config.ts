import type { Config } from "tailwindcss";

/**
 * Tokens del rediseño (ver el lienzo "Eco Carlos Rediseño", tablero "Sistema
 * visual"). La paleta es semántica a propósito: los componentes usan `ink`,
 * `line`, `brand`… y no colores crudos de Tailwind, para que un cambio de marca
 * sea una sola edición aquí.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hocs/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#101410",
        body: "#414A3C",
        muted: "#7B8474",
        faint: "#9AA394",
        line: { DEFAULT: "#E4E7E1", strong: "#D5DACF" },
        surface: { DEFAULT: "#F6F7F4", soft: "#FAFBF9" },
        brand: {
          50: "rgb(var(--brand-50) / <alpha-value>)",
          100: "rgb(var(--brand-100) / <alpha-value>)",
          300: "rgb(var(--brand-300) / <alpha-value>)",
          400: "rgb(var(--brand-400) / <alpha-value>)",
          500: "rgb(var(--brand-500) / <alpha-value>)",
          600: "rgb(var(--brand-600) / <alpha-value>)",
          700: "rgb(var(--brand-700) / <alpha-value>)",
          ink: "rgb(var(--brand-ink) / <alpha-value>)",
        },
        danger: { DEFAULT: "#C0392B", soft: "#FBF2F1", line: "#F1DADA" },
        warn: { DEFAULT: "#B45309", soft: "#FDF5E7" },
        ok: { DEFAULT: "#3F7D58", soft: "#F4F7EE" },
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        ctl: "0.625rem",
        card: "0.75rem",
        modal: "1rem",
      },
      boxShadow: {
        pop: "0 12px 32px rgba(16, 20, 16, 0.14)",
        modal: "0 24px 60px rgba(16, 20, 16, 0.28)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "page-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-8px) rotate(1deg)" },
        },
        "marquee": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(.22,1,.36,1) both",
        "page-in": "page-in 0.35s cubic-bezier(.22,1,.36,1) both",
        "float-soft": "float-soft 6s ease-in-out infinite",
        "marquee": "marquee 24s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
