/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#000000",
        obsidian: "#0b0710",
        surface: "#181818",
        cogni: {
          purple: "#b75ff6",
          deep: "#8b2fd6",
          hover: "#9d45e6",
          lavender: "#ebddf7",
          tint: "#eacdff",
          gold: "#fbb144",
          sand: "#dfc9a7",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "sans-serif"],
        wide: ['"REM"', '"Orbitron"', "sans-serif"],
        sans: ['"Manrope"', "system-ui", "sans-serif"],
        tech: ['"Oxanium"', "sans-serif"],
      },
      boxShadow: {
        "cogni-glow": "0 0 24px rgba(183, 95, 246, 0.45)",
        "cogni-soft": "0 0 18px rgba(183, 95, 246, 0.25)",
        "cogni-gold": "0 0 20px rgba(251, 177, 68, 0.35)",
      },
    },
  },
  plugins: [],
};
