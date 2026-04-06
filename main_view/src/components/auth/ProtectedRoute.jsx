// src/components/auth/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { loginActions, loginSelectors } from '../../store';
import { useEffect } from 'react';

/**
 * 보호된 라우트 컴포넌트
 * 인증되지 않은 사용자가 접근하면 로그인 페이지로 리다이렉트
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const isAdmin = loginSelectors.useIsAdmin()
  const location = useLocation();
  const error = loginSelectors.useError()

  // 초기화 전에는 로딩 표시
  // if (!isInitialized) {
  //   return <div>Loading...</div>;
  // }
  
  if (error) {
    console.log(error)
    return <Navigate to={"/admin/login"} state={{ from: location }} replace />;
  } else if (!isAuthenticated) {
    loginActions.requestUserInfoByToken()
  } else if (!isAdmin) {
    return <Navigate to={"/"} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
