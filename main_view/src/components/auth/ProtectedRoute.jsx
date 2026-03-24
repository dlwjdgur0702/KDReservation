// src/components/auth/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { loginSelectors } from '../../store';

/**
 * 보호된 라우트 컴포넌트
 * 인증되지 않은 사용자가 접근하면 로그인 페이지로 리다이렉트
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const isInitialized = loginSelectors.useIsInitialized();
  const location = useLocation();

  // 초기화 전에는 로딩 표시
  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    // 현재 위치를 state에 저장하여 로그인 후 되돌아올 수 있도록 함
    return <Navigate to={"/admin/login"} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
