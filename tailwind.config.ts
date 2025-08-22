import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1200px" } },
    extend: {
      colors: {
        brand: {
          DEFAULT: "#6D5EF6",
          50: "#F2F1FF",
          100: "#E6E4FF",
          200: "#C8C3FF",
          300: "#A9A2FF",
          400: "#8B82FF",
          500: "#6D5EF6",
          600: "#5548D6",
          700: "#4337A8",
          800: "#31287A",
          900: "#201B4D",
        },
      },
      borderRadius: { xl: "1rem", "2xl": "1.25rem" },
      boxShadow: { soft: "0 10px 30px rgba(0,0,0,.08)" },
    },
  },
  plugins: [],
} satisfies Config;
