import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF7F2",
        line: "#E8E0D5",
        ink: "#1E1B18",
        terracotta: { DEFAULT: "#C84B31", dark: "#A93C26", soft: "#F6E3DD" },
        fir: { DEFAULT: "#2D4739", dark: "#1F3328", soft: "#DDE7E0" },
        gold: { DEFAULT: "#D4A373", dark: "#B98450", soft: "#F3E4D2" },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        hand: ["var(--font-caveat)", "cursive"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 6px 24px -8px rgba(30,27,24,0.18)",
        glow: "0 0 0 4px rgba(212,163,115,0.35), 0 0 24px rgba(212,163,115,0.6)",
      },
      keyframes: {
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-5px) rotate(-2deg)" },
          "40%": { transform: "translateX(5px) rotate(2deg)" },
          "60%": { transform: "translateX(-3px)" },
          "80%": { transform: "translateX(3px)" },
        },
        halo: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(212,163,115,0.0), 0 0 8px rgba(212,163,115,0.5)" },
          "50%": { boxShadow: "0 0 0 4px rgba(212,163,115,0.35), 0 0 22px rgba(212,163,115,0.9)" },
        },
      },
      animation: { shake: "shake 0.45s ease-in-out", halo: "halo 2.4s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
