/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#ff9500',
          orangeHover: '#e08200',
          orangeLight: '#fff6e5',
          bg: '#f8f9fa',
          card: '#ffffff',
          text: '#1a1a1a',
          muted: '#7e7e7e',
          border: '#f2f2f7',
        }
      },
      boxShadow: {
        'premium': '0 8px 30px rgb(0 0 0 / 0.04)',
        'premium-hover': '0 12px 40px rgb(0 0 0 / 0.08)',
        'orange-glow': '0 8px 25px rgba(255, 149, 0, 0.2)',
      },
      fontFamily: {
        sans: ['Outfit', '-apple-system', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
