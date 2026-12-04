/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#080B14",
        abyss: "#0B1020",
        neon: {
          purple: "#A855F7",
          blue: "#3B82F6",
          cyan: "#22D3EE",
          magenta: "#EC4899",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "sans-serif"],
        sans: ['"Space Grotesk"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        "neon-cyan": "0 0 24px rgba(34, 211, 238, 0.35)",
        "neon-purple": "0 0 28px rgba(168, 85, 247, 0.38)",
        "neon-magenta": "0 0 24px rgba(236, 72, 153, 0.35)",
      },
      backgroundImage: {
        "cyber-radial":
          "radial-gradient(circle at 50% 0%, rgba(168, 85, 247, 0.16), transparent 55%), radial-gradient(circle at 85% 25%, rgba(34, 211, 238, 0.12), transparent 45%)",
      },
    },
  },
  plugins: [],
};
