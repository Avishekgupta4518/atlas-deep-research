/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#17212b",
        muted: "#77818d",
        accent: "#226f64",
      },
      boxShadow: {
        soft: "0 16px 48px rgba(24, 39, 50, 0.08)",
      },
    },
  },
  plugins: [],
};
