/**
 * Theme Index
 *
 * 통합 테마 export
 * 사용자 페이지와 관리자 페이지 테마를 제공
 */

export { userTheme, type UserTheme } from './userTheme';
export { adminTheme, type AdminTheme } from './adminTheme';

/**
 * 현재 테마 타입
 */
export type ThemeType = 'user' | 'admin';

/**
 * 테마별 CSS 클래스 접두사
 */
export const themePrefixes = {
  user: '',
  admin: 'dark',
} as const satisfies Record<ThemeType, string>;

/**
 * TailwindCSS 테마 컬러 매핑
 *
 * tailwind.config.js에서 사용하는 컬러 값
 */
export const tailwindColors = {
  // User Theme Colors
  'user-primary': '#4a7c59',
  'user-primary-hover': '#3a6346',
  'user-primary-light': '#5a8c69',
  'user-primary-lighter': '#c8e8d0',
  'user-primary-accent': '#d8f0de',
  'user-bg': '#faf6f0',
  'user-card': '#f5f1ea',
  'user-card-featured': '#f0ece4',
  'user-gold': '#c4a66a',

  // Admin Theme Colors
  'admin-primary': '#84B179',
  'admin-primary-hover': '#6E9F64',
  'admin-dark-bg': '#0F172A',
  'admin-dark-surface': '#1E293B',
  'admin-dark-border': '#334155',
} as const;
