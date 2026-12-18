const plugin = require("tailwindcss/plugin");
module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        vivid: {
          cyan: "#2ee6ff",
          violet: "#b197ff",
          amber: "#ffc42e",
          rose: "#ff5c7c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
      },
      letterSpacing: {
        display: "var(--tracking-display)",
      },
    },
  },
  plugins: [
    plugin(function ({ addVariant }) {
      addVariant("light", "html.light &:not(.shareable-display-dark *)");
      addVariant("export", ".shareable-display-dark &");
    }),
  ],
};
