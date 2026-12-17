/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: { 950: "#050816", 900: "#0a0f24", 800: "#111833", 700: "#1b2547" },
        electric: { DEFAULT: "#2f80ff", 400: "#5b9bff", 600: "#1f63e0" },
        violet: { DEFAULT: "#8b5cf6", 400: "#a78bfa" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(47,128,255,0.45)",
      },
    },
  },
  plugins: [],
};
