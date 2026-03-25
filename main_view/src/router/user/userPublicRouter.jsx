import { element } from "prop-types";
import { Children, lazy, Suspense } from "react";
import UserLayout from "../../layouts/UserLayout";


const LoadingFallback = () => <div>Loading...</div>;
const Login = lazy(() => import("../../pages/user/LoginPage"))
const Main = lazy(() => import("../../pages/user/MainPage"))
const Register = lazy(() => import("../../pages/user/RegisterPage"))
const My = lazy(() => import("../../pages/user/UserMyPage"))


const userPublicRouter = [
    {
        path: "/",
        element: <UserLayout />, // 1. 여기서 전체 레이아웃을 감싼다.
        children: [
            {
                index: true,
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <Main />
                    </Suspense>
                ),
            },
            {
                path: "login",
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <Login />
                    </Suspense>
                ),
            },
            {
                path: "register",
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <Register />
                    </Suspense>
                ),
            },
        ],
    },
];

export default userPublicRouter