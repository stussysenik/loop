/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        // Pure neutral system. Ink is black at varying alpha over a white
        // canvas — no tinted grays, no warm/cool casts. See the
        // scandinavian-design skill for the rationale and contrast rungs.
        canvas: "#ffffff",
        ink: {
          DEFAULT: "#000000", // primary ink
          900: "#000000",
          700: "rgb(0 0 0 / 68%)", // body text
          500: "rgb(0 0 0 / 44%)", // metadata / tertiary
          300: "rgb(0 0 0 / 28%)", // faint
          100: "rgb(0 0 0 / 10%)", // borders
          50: "rgb(0 0 0 / 5%)", // hover fill
        },
      },
      borderRadius: {
        // Restrained radii. One scale, used consistently.
        lg: "10px",
        xl: "14px",
        "2xl": "18px",
      },
      maxWidth: {
        prose: "68ch",
      },
      transitionTimingFunction: {
        swift: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
