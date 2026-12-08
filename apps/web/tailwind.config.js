/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        canvas: "#f5f7fb",
        brand: {
          50: "#eef4ff",
          100: "#d9e7ff",
          500: "#3478f6",
          600: "#2463dc",
          700: "#1d4fb8"
        }
      },
      boxShadow: {
        panel: "0 12px 40px rgba(27, 45, 80, 0.07)"
      }
    }
  },
  plugins: []
};
