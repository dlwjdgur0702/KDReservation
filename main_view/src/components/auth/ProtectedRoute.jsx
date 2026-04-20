// src/components/auth/ProtectedRoute.jsx
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { loginActions, loginSelectors, useLoginStore } from '../../store';
import { useEffect } from 'react';

/**
 * 보호된 라우트 컴포넌트
 * 인증되지 않은 사용자가 접근하면 로그인 페이지로 리다이렉트
 */
const ProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const isAdmin = loginSelectors.useIsAdmin()
  const location = useLocation();
  const error = loginSelectors.useError()
  const { setError } = useLoginStore.getState()
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/admin/login", { state: { from: location }, replace: true })
    } else if (!isAdmin) {
      navigate("/", { state: { from: location }, replace: true });
    }
  }, [isAuthenticated, isAdmin, location]);

  return children;
};

export default ProtectedRoute;
