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
        // ============================================
        // User Theme Colors (Light Mode)
        // ============================================
        'user-primary': {
          DEFAULT: '#4a7c59',
          hover: '#3a6346',
          light: '#5a8c69',
          lighter: '#c8e8d0',
          accent: '#d8f0de',
        },
        'user-bg': {
          DEFAULT: '#faf6f0',
          light: '#fefcf8',
          dark: '#f0ece4',
        },
        'user-card': {
          DEFAULT: '#ffffff',
          light: '#f5f1ea',
          featured: '#f0ece4',
        },
        'user-gold': {
          DEFAULT: '#c4a66a',
          light: '#d4b67a',
          dark: '#b4965a',
        },

        // ============================================
        // Admin Theme Colors (Dark Mode)
        // ============================================
        'admin-primary': {
          DEFAULT: '#84B179',
          hover: '#6E9F64',
          light: '#A2CB8B',
          lighter: '#C7EABB',
          accent: '#E8F6BD',
        },
        'admin-dark-bg': '#0F172A',
        'admin-dark-surface': '#1E293B',
        'admin-dark-border': '#334155',
        'admin-dark-hover': '#334155',

        // ============================================
        // Legacy Colors (Backward Compatibility)
        // ============================================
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

        // ============================================
        // Semantic Colors
        // ============================================
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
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
        headline: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        'headline-kr': [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Pretendard',
          'Malgun Gothic',
          'sans-serif',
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
