/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#84B179',
          hover: '#6E9F64',
          light: '#A2CB8B',
          lighter: '#C7EABB',
          accent: '#E8F6BD',
        },
        dark: {
          bg: '#0F172A',
          surface: '#1E293B',
          border: '#334155',
        },
        secondary: '#C7EABB',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
          'Black Han Sans',
        ],
      },
      borderRadius: {
        'lg': '0.5rem',
        'xl': '0.75rem',
      },
      backdropBlur: {
        'xs': '2px',
      },
      keyframes: {
        fadeInUp: {
          'from': {
            opacity: '0',
            transform: 'translateY(20px)',
          },
          'to': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        fadeIn: {
          'from': {
            opacity: '0',
            transform: 'translateY(-10px)',
          },
          'to': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        modalIn: {
          '0%': {
            opacity: '0',
            transform: 'scale(0.96) translateY(12px)',
          },
          '100%': {
            opacity: '1',
            transform: 'scale(1) translateY(0)',
          },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.3s ease-out',
        'modal-in': 'modalIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
}
