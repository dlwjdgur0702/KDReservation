import { Navigate, useLocation } from "react-router-dom";
import { loginSelectors } from "@/store";
import { loginActions } from "../../store";

const UserProtectedRoute = ({ children }) => {
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const location = useLocation();
  const error = loginSelectors.useError()

  if (error) {
    console.log(error)
    return <Navigate to={"/login"} state={{ from: location }} replace />;
  } else if (!isAuthenticated) {
    loginActions.requestUserInfoByToken()
    // 현재 위치를 state에 저장하여 로그인 후 되돌아올 수 있도록 함
  } 
  
  return children
};

export default UserProtectedRoute;
