import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginSelectors, useLoginStore } from "@/store";
import { loginActions } from "../../store";
import { useEffect } from "react";
import { sign } from "crypto";

const UserProtectedRoute = ({ children }) => {
  const navigate = useNavigate()
  const { setError } = useLoginStore.getState()
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const signing = loginSelectors.useSigning()
  const isInitialized = loginSelectors.useIsInitialized()
  const isLogingOut = loginSelectors.useIsLogingOut()
  const error = loginSelectors.useError()
  const location = useLocation();

  useEffect(() => {
    // 초기화되지 않았으면 아직 체크하지 않음
    if (!isInitialized) {
      return
    }

    // 초기화 후 인증 체크
    if (!isLogingOut && !signing && !isAuthenticated) {
      navigate("/login", { state: { from: location }, replace: true });
    }
  }, [error, signing, isAuthenticated, location, isInitialized])

  if (signing || isLogingOut) {
    return <div></div>
  }
  
  return children
};

export default UserProtectedRoute;
