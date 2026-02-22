// Route constants
export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',

  // Super Admin routes
  SUPER_ADMIN: {
    DASHBOARD: '/super-admin/dashboard',
    COMPANIES: '/super-admin/companies',
    COMPANY_DETAIL: (id: string) => `/super-admin/companies/${id}`,
    COMPANY_CREATE: '/super-admin/companies/new',
  },

  // Company Admin routes
  COMPANY_ADMIN: {
    DASHBOARD: '/company-admin/dashboard',
    DEPARTMENTS: '/company-admin/departments',
    DEPARTMENT_DETAIL: (id: string) => `/company-admin/departments/${id}`,
    DEPARTMENT_CREATE: '/company-admin/departments/new',
    EMPLOYEES: '/company-admin/employees',
    EMPLOYEE_DETAIL: (id: string) => `/company-admin/employees/${id}`,
    EMPLOYEE_CREATE: '/company-admin/employees/new',
    POINTS: '/company-admin/points',
    PRODUCTS: '/company-admin/products',
    PRODUCT_DETAIL: (id: string) => `/company-admin/products/${id}`,
    PRODUCT_CREATE: '/company-admin/products/new',
  },

  // Department Admin routes
  DEPT_ADMIN: {
    DASHBOARD: '/dept-admin/dashboard',
    EMPLOYEES: '/dept-admin/employees',
    EMPLOYEE_DETAIL: (id: string) => `/dept-admin/employees/${id}`,
    POINTS: '/dept-admin/points',
  },

  // Employee routes
  EMPLOYEE: {
    DASHBOARD: '/employee/dashboard',
    PRODUCTS: '/employee/products',
    PRODUCT_DETAIL: (id: string) => `/employee/products/${id}`,
    ORDERS: '/employee/orders',
    ORDER_DETAIL: (id: string) => `/employee/orders/${id}`,
    POINTS: '/employee/points',
    PROFILE: '/employee/profile',
  },

  // Common
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
} as const
