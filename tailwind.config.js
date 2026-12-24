/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'warm-white': '#FAF8F5',
        'warm-cream': '#F3ECE2',
        'soft-beige': '#6B665E',
        'charcoal': '#1C1B19',
        'deep-charcoal': '#121210',
        'charcoal-border': '#E5DCD2',
        'card-bg': '#FFFFFF',
        'muted-bronze': '#8C6D46',
        'antique-gold': '#C5A880',
        'dark-text': '#1C1B19',
        'body-text': '#4A463F',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
