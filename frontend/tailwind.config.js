/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: "#A5A79B",
        "sage-dark": "#8E9084",
        cream: "#E8D2B5",
        "cream-muted": "#DEC4A3",
        ink: "#1C1917",
        "ink-muted": "#44403C",
        burgundy: "#590907",
        "burgundy-hover": "#420605",
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Newsreader"', "Georgia", "serif"],
        sans: ['"Inter"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
