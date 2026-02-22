// Permission constants
export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  COMPANY_ADMIN = 'COMPANY_ADMIN',
  DEPT_ADMIN = 'DEPT_ADMIN',
  EMPLOYEE = 'EMPLOYEE',
}

export const PERMISSIONS = {
  // Super Admin permissions
  SUPER_ADMIN: [
    'company:create',
    'company:read',
    'company:update',
    'company:delete',
  ],

  // Company Admin permissions
  COMPANY_ADMIN: [
    'department:create',
    'department:read',
    'department:update',
    'department:delete',
    'employee:create',
    'employee:read',
    'employee:update',
    'employee:delete',
    'point:credit',
    'point:debit',
    'product:create',
    'product:read',
    'product:update',
    'product:delete',
  ],

  // Department Admin permissions
  DEPT_ADMIN: [
    'employee:read',
    'employee:update',
    'point:credit',
    'point:debit',
  ],

  // Employee permissions
  EMPLOYEE: [
    'product:read',
    'order:create',
    'order:read',
    'point:read',
  ],
} as const

export const roleLabels = {
  [Role.SUPER_ADMIN]: '최고 관리자',
  [Role.COMPANY_ADMIN]: '회사 관리자',
  [Role.DEPT_ADMIN]: '부서 관리자',
  [Role.EMPLOYEE]: '직원',
} as const
