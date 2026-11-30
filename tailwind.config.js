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
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#38a8f8',
          500: '#0e8ce8',
          600: '#0270c6',
          700: '#0359a0',
          800: '#074c83',
          900: '#0c3f6d',
          950: '#082847',
        },
      },
    },
  },
  plugins: [],
}
