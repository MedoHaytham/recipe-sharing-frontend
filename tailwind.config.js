/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./pages/**/*.{js,jsx,mdx}",
    "./components/**/*.{js,jsx,mdx}",
    "./app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream:      "#f5f0e8",
        parchment:  "#ede6d3",
        terracotta: "#c4622d",
        burnt:      "#a0481a",
        forest:     "#3b5c3f",
        sage:       "#7a9e7e",
        charcoal:   "#1e1e1e",
        ink:        "#2d2a26",
        muted:      "#7a7060",
      },
      fontFamily: {
        playfair: ["Playfair Display", "serif"],
        dm:       ["DM Sans", "sans-serif"],
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease both",
      },
    },
  },
  plugins: [],
};

module.exports = config;
