// src/components/auth/ProtectedRoute.jsx
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { loginActions, loginSelectors, useLoginStore } from '../../store';
import { useEffect } from 'react';
import { userActions } from '@/store/user/actions';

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
  const signing = loginSelectors.useSigning()
  const isInitialized = loginSelectors.useIsInitialized()
  const { setError } = useLoginStore.getState()
  
  // const move = () => {navigate("/", { state: { from: location }, replace: true });}
  useEffect(() => {
    // console.log("on ProtectedRoute", isInitialized, isAuthenticated, isAdmin, signing, error)
    
    if (!isAdmin || !isAuthenticated) {
      navigate("/", { state: { from: location }, replace: true });
    }

    // if (location.pathname.startsWith("/admin/login")) { navigate("/admin", { state: { from: location }, replace: true }) }
  }, [isInitialized, isAuthenticated, isAdmin, signing, location]);
  
  if (signing) {
    return <div></div>
  }
  return children;
};

export default ProtectedRoute;
