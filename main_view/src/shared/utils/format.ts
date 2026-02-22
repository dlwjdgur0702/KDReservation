// Format utility functions
import dayjs from 'dayjs'
import 'dayjs/locale/ko'

dayjs.locale('ko')

/**
 * Format date to string
 */
export function formatDate(date: Date | string, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

/**
 * Format date to datetime string
 */
export function formatDateTime(date: Date | string): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('ko-KR')
}

/**
 * Format point amount
 */
export function formatPoints(points: number): string {
  return formatNumber(points) + 'P'
}

/**
 * Format currency (KRW)
 */
export function formatCurrency(amount: number): string {
  return '₩' + formatNumber(amount)
}
