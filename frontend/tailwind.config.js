/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--color-paper) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        surfaceAlt: "rgb(var(--color-surface-alt) / <alpha-value>)",
        soft: "rgb(var(--color-soft) / <alpha-value>)",
        accentSoft: "rgb(var(--color-accent-soft) / <alpha-value>)",
        editor: "rgb(var(--color-editor) / <alpha-value>)",
        toolbar: "rgb(var(--color-toolbar) / <alpha-value>)",
        hover: "rgb(var(--color-hover) / <alpha-value>)",
        success: "rgb(var(--color-success) / <alpha-value>)",
        successBg: "rgb(var(--color-success-bg) / <alpha-value>)",
        successBorder: "rgb(var(--color-success-border) / <alpha-value>)",
        dangerBg: "rgb(var(--color-danger-bg) / <alpha-value>)",
        dangerBorder: "rgb(var(--color-danger-border) / <alpha-value>)",
        button: "rgb(var(--color-button) / <alpha-value>)",
        buttonText: "rgb(var(--color-button-text) / <alpha-value>)",
        overlay: "rgb(var(--color-overlay) / <alpha-value>)",
      },

      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        serif: ["Playfair Display", "serif"],
      },
    },
  },

  plugins: [],
};
