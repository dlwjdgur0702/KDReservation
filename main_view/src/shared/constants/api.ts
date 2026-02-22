// API constants
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  TIMEOUT: 30000,
} as const

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },

  // Company endpoints (Super Admin)
  COMPANIES: {
    LIST: '/companies',
    CREATE: '/companies',
    DETAIL: (id: string) => `/companies/${id}`,
    UPDATE: (id: string) => `/companies/${id}`,
    DELETE: (id: string) => `/companies/${id}`,
  },

  // Department endpoints
  DEPARTMENTS: {
    LIST: '/departments',
    CREATE: '/departments',
    DETAIL: (id: string) => `/departments/${id}`,
    UPDATE: (id: string) => `/departments/${id}`,
    DELETE: (id: string) => `/departments/${id}`,
    TREE: '/departments/tree',
  },

  // Employee endpoints
  EMPLOYEES: {
    LIST: '/employees',
    CREATE: '/employees',
    DETAIL: (id: string) => `/employees/${id}`,
    UPDATE: (id: string) => `/employees/${id}`,
    DELETE: (id: string) => `/employees/${id}`,
  },

  // Point endpoints
  POINTS: {
    BALANCE: (employeeId: string) => `/points/${employeeId}/balance`,
    CREDIT: '/points/credit',
    DEBIT: '/points/debit',
    HISTORY: (employeeId: string) => `/points/${employeeId}/history`,
  },

  // Product endpoints
  PRODUCTS: {
    LIST: '/products',
    CREATE: '/products',
    DETAIL: (id: string) => `/products/${id}`,
    UPDATE: (id: string) => `/products/${id}`,
    DELETE: (id: string) => `/products/${id}`,
  },

  // Order endpoints
  ORDERS: {
    LIST: '/orders',
    CREATE: '/orders',
    DETAIL: (id: string) => `/orders/${id}`,
    CANCEL: (id: string) => `/orders/${id}/cancel`,
  },
} as const
