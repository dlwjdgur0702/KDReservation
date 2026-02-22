// Router configuration
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from '@/shared/constants/routes'

// Placeholder components - will be replaced with actual implementations
const Placeholder = ({ name }: { name: string }) => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <h1 className="text-2xl font-bold">{name}</h1>
      <p className="text-gray-500">페이지 준비 중</p>
    </div>
  </div>
)

// Lazy load imports will be added here
// const LoginPage = lazy(() => import('@/domains/auth/components/LoginForm'))
// const SuperAdminDashboard = lazy(() => import('@/domains/dashboard/...'))

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={ROUTES.LOGIN} replace />,
  },
  {
    path: ROUTES.LOGIN,
    element: <Placeholder name="로그인" />,
  },
  {
    path: ROUTES.SUPER_ADMIN.DASHBOARD,
    element: <Placeholder name="최고 관리자 대시보드" />,
  },
  {
    path: ROUTES.SUPER_ADMIN.COMPANIES,
    element: <Placeholder name="회사 관리" />,
  },
  {
    path: ROUTES.COMPANY_ADMIN.DASHBOARD,
    element: <Placeholder name="회사 관리자 대시보드" />,
  },
  {
    path: ROUTES.DEPT_ADMIN.DASHBOARD,
    element: <Placeholder name="부서 관리자 대시보드" />,
  },
  {
    path: ROUTES.EMPLOYEE.DASHBOARD,
    element: <Placeholder name="직원 대시보드" />,
  },
  {
    path: ROUTES.NOT_FOUND,
    element: <Placeholder name="페이지를 찾을 수 없습니다" />,
  },
])
