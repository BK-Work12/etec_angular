/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-green': '#1B8354',
        'level-green': '#00b050',
        'level-blue': '#4269b8',
        'level-orange': '#f49f51',
        'level-red': '#c00000',
      },
      fontFamily: {
        'ibm-plex': ['IBM Plex Sans Arabic', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
