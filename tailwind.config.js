/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
      },
      colors: {
        ink: "#080d16",
        panel: "#101927",
        mint: "#b8ff6a",
        violet: "#a78bfa",
      },
      boxShadow: {
        glow: "0 0 70px rgba(184, 255, 106, 0.14)",
      },
    },
  },
  plugins: [],
};
