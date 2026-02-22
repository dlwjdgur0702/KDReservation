// Route guards for authentication and authorization
import { Navigate } from 'react-router-dom'
import { Role } from '@/shared/constants/permissions'
import { storage } from '@/shared/utils/storage'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: Role[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const token = storage.getToken()
  const userRole = storage.get<{ role: Role }>('user')?.role

  // Check if user is authenticated
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // Check if user has required role
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/403" replace />
  }

  return <>{children}</>
}

// Higher-order component for role-based access control
export function withRoles(allowedRoles: Role[]) {
  return function RoleWrapper({ children }: { children: React.ReactNode }) {
    return <ProtectedRoute allowedRoles={allowedRoles}>{children}</ProtectedRoute>
  }
}
