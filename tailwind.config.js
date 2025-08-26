// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // <--- THIS LINE IS CRUCIAL
    // Any other paths where you use Tailwind classes, e.g., if you have a `pages` directory
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};