import { useNavigate } from "react-router-dom";


const useAuthMove = () => {
    const navigate = useNavigate();

    const moveToAdminLogin = () => {
        navigate({ pathname: "/admin/login" });
    };

    const moveToLogin = () => {
        navigate({ pathname: "/login" });
    };

    const moveToDashboard = () => {
        navigate({ pathname: "/admin/dash"})
    }

    return {
        moveToDashboard,
        moveToAdminLogin,
        moveToLogin,
    };
};

export default useAuthMove;
