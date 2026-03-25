import { element } from "prop-types";
import { Children, lazy, Suspense } from "react";
import UserLayout from "../../layouts/UserLayout";

const LoadingFallback = () => <div>Loading...</div>;
const Login = lazy(() => import("../../pages/user/LoginPage"));
const Main = lazy(() => import("../../pages/user/MainPage"));
const Register = lazy(() => import("../../pages/user/RegisterPage"));

const ScheduleDetail = lazy(
    () => import("../../pages/user/schedule/ScheduleDetailPage"),
);

const userPublicRouter = [
    {
        path: "login",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <Login></Login>
            </Suspense>
        ),
    },
    {
        path: "/",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <Main></Main>
            </Suspense>
        ),
    },
    {
        path: "register",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <Register></Register>
            </Suspense>
        ),
    },
    {
        path: "detail/:scheduleId",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                
                <ScheduleDetail />
            </Suspense>
        ),
    },
];

export default userPublicRouter;
