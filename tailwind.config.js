/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        ink: "#17202a",
        mint: "#0f9f8f",
        coral: "#e05f4f",
        amber: "#d58a16",
        sky: "#2f80ed",
      },
    },
  },
  plugins: [],
};
