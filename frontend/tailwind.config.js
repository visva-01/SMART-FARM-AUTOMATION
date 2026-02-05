/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // ✅ Enables manual dark mode via 'dark' class
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#16a34a", // Green theme for Smart Farm
        accent: "#22c55e",
        surface: "#f8fafc",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
