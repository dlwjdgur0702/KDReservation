import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginSelectors, useLoginStore } from "@/store";
import { loginActions } from "../../store";
import { useEffect } from "react";

const UserProtectedRoute = ({ children }) => {
  const navigate = useNavigate()
  const { setError } = useLoginStore.getState()
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const error = loginSelectors.useError()
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location }, replace: true });
    }
  }, [error, isAuthenticated, location])
  
  return children
};

export default UserProtectedRoute;
