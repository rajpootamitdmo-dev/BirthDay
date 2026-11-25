/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'scrap-pink': '#ffe3ec',
        'scrap-accent': '#f472b6',
        'scrap-deep': '#db2777',
        'scrap-paper': '#fdfaf5',
        'scrap-rose': '#be185d',
      },
      fontFamily: {
        hand: ['"Caveat"', 'cursive'],
        cute: ['"Comfortaa"', 'sans-serif'],
        typewriter: ['"Special Elite"', 'monospace'],
        fun: ['"Fredoka"', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
      },
    },
  },
  plugins: [],
};
