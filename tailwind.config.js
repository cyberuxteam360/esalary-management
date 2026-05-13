/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f6f4f8",
        foreground: "#0f172a",
        border: "#ddd4e6",
        muted: "#64748b",
        card: "#ffffff",
        primary: {
          DEFAULT: "#7a52a0",
          foreground: "#ffffff",
        },
        accent: "#efe5f7",
      },
      boxShadow: {
        soft: "0 3px 12px rgba(56, 39, 73, 0.08)",
      },
      borderRadius: {
        xl: "0.75rem",
      },
      fontFamily: {
        sans: ["Segoe UI", "Tahoma", "sans-serif"],
      },
    },
  },
  plugins: [],
};
