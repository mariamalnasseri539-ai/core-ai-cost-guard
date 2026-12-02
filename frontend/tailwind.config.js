/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif']
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          700: '#16355c',
          800: '#0f2744',
          900: '#0b2240',
          950: '#07172c'
        }
      }
    }
  },
  plugins: []
};
