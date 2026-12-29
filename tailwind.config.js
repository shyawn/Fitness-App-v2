const plugin = require("tailwindcss/plugin");
const palette = require("./constants/palette.json");

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const variables = (colors) =>
  Object.fromEntries(
    Object.entries(colors).map(([name, hex]) => [`--${kebab(name)}`, hex]),
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./components/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: Object.fromEntries(
        Object.keys(palette.dark).map((name) => [
          kebab(name),
          `var(--${kebab(name)})`,
        ]),
      ),
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ":root": variables(palette.light),
        ".dark:root": variables(palette.dark),
      }),
    ),
  ],
};
