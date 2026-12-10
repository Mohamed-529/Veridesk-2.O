/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: "#FAF6F0",
        "sage-dark": "#EDE5D8",
        cream: "#FFFFFF",
        "cream-muted": "#FAF6F0",
        ink: "#1C1917",
        "ink-muted": "#44403C",
        burgundy: "#115E59",
        "burgundy-hover": "#0F4C48",
        ivory: "#FAF6F0",
        "peacock-teal": "#115E59",
        "peacock-hover": "#0F4C48",
        terracotta: "#C2410C",
        ochre: "#CA8A04",
        plum: "#701A75",
      },
      fontFamily: {
        serif: ['"Newsreader"', '"Instrument Serif"', "Georgia", "serif"],
        sans: ['"Inter"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
