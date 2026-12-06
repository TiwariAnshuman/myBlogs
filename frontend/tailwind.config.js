/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        paper: "#F5F3EE",
        ink: "#202020",
        muted: "#77736D",
        accent: "#A65B42",
        border: "#E5E0D7",
      },

      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        serif: ["Playfair Display", "serif"],
      },
    },
  },

  plugins: [],
};