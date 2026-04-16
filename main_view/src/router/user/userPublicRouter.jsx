import { element } from "prop-types";
import { Children, lazy, Suspense } from "react";
import UserLayout from "../../layouts/UserLayout";

const LoadingFallback = () => <div>Loading...</div>;
const Login = lazy(() => import("../../pages/user/LoginPage"));
const Main = lazy(() => import("../../pages/user/MainPage"));
const Register = lazy(() => import("../../pages/user/RegisterPage"));
const SignupMethod = lazy(() => import("../../pages/user/SignupMethodPage"));
// const My = lazy(() => import("../../pages/user/UserMyPage"))
const ScheduleDetail = lazy(
    () => import("../../pages/user/schedule/ScheduleDetailPage"),
);
const KakaoRedirect = lazy(() => import("../../pages/user/KakaoRedirectPage"));
const StadiumSectionPage = lazy(() => import("../../pages/user/stadium/StadiumSectionPage"))
const StadiumSeatViewpointPage = lazy(() => import("../../pages/user/stadium/StadiumSeatViewpointPage"))
const GoogleRedirect = lazy(
    () => import("../../pages/user/GoogleRedirectPage"),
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
        path: "signup",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <SignupMethod />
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
    {
        path: "user/kakao",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <KakaoRedirect />
            </Suspense>
        ),
    },
    {
        path: "user/google",
        element: (
            <Suspense fallback={<LoadingFallback />}>
                <GoogleRedirect />
            </Suspense>
        ),
    },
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
                path: "detail/:scheduleId",
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <ScheduleDetail />
                    </Suspense>
                ),
            },
            {
                path: "stadium",
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <StadiumSectionPage></StadiumSectionPage>
                    </Suspense>
                ),
            },
            {
                path: "stadium/viewpoint/:sectionId",
                element: (
                    <Suspense fallback={<LoadingFallback />}>
                        <StadiumSeatViewpointPage />
                    </Suspense>
                ),
            }
        ],
    },
];

export default userPublicRouter;
