/**
 * Admin Page Theme
 *
 * 관리자 페이지 전용 테마 - 다크 모드 기반
 * 효율적인 데이터 관리와 장시간 작업에 최적화
 */

export const adminTheme = {
  colors: {
    // Primary Green - 관리자 페이지에서도 동일한 브랜드 컬러 사용
    primary: {
      DEFAULT: '#84B179',
      hover: '#6E9F64',
      light: '#A2CB8B',
      lighter: '#C7EABB',
      accent: '#E8F6BD',
    },

    // Dark Background
    dark: {
      bg: '#0F172A',        // 메인 배경
      surface: '#1E293B',   // 카드, 사이드바
      border: '#334155',    // 경계선
      hover: '#334155',     // 호버 상태
    },

    // Text Colors (Dark Mode)
    text: {
      primary: '#F9FAFB',     // 주요 텍스트
      secondary: '#94A3B8',   // 보조 텍스트
      tertiary: '#64748B',    // 3차 텍스트
      disabled: '#475569',    // 비활성 텍스트
    },

    // Semantic Colors (Dark Mode)
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },

  // Spacing
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
  },

  // Border Radius
  borderRadius: {
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
  },

  // Font Families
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
    ],
    mono: [
      'ui-monospace',
      'SFMono-Regular',
      'Menlo',
      'Monaco',
      'Consolas',
      'monospace',
    ],
  },

  // Font Sizes
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
  },

  // Shadows
  shadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.4), 0 1px 2px -1px rgb(0 0 0 / 0.4)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
  },

  // Z-index
  zIndex: {
    sidebar: 1000,
    header: 1010,
    dropdown: 1020,
    modalBackdrop: 1030,
    modal: 1040,
  },

  // Transitions
  transition: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

export type AdminTheme = typeof adminTheme;
