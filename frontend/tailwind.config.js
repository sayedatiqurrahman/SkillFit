/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F8F5F0',
          200: '#F0EBE3',
          300: '#E5DDD2',
        },
        forest: {
          50: '#F0F7F4',
          100: '#DCEEE6',
          200: '#B8DDCD',
          300: '#86C4AB',
          400: '#52A585',
          500: '#2D7A5F',
          600: '#1B5C46',
          700: '#164A39',
          800: '#133C2F',
          900: '#0F3228',
        },
        gold: {
          400: '#D4A84B',
          500: '#C4952A',
          600: '#A67B1F',
        },
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(27, 92, 70, 0.08)',
        card: '0 8px 30px -8px rgba(27, 92, 70, 0.12)',
      },
    },
  },
  plugins: [],
}
