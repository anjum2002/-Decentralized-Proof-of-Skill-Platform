/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        accent: "#0f766e",
        sunrise: "#f97316",
        sand: "#f8f5ef"
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["Trebuchet MS", "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 60px rgba(16, 24, 40, 0.12)"
      }
    }
  },
  plugins: []
};
