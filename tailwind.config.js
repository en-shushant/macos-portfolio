/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyan: { 400: '#00f5d4', 500: '#06b6d4' },
        violet: { 400: '#9b5de5', 500: '#8b5cf6' },
        pink: { 400: '#f15bb5', 500: '#ec4899' },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['Space Grotesk', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
