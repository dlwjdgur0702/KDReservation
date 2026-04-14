import { Suspense, lazy } from "react";
import MyIndexPage from "../../pages/user/profile/MyIndexPage";
import UserLayout from "../../layouts/UserLayout";
import myRouter from "./children/myRouter";
import { element } from "prop-types";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;
const SelectSeat = lazy(() => import("../../pages/user/schedule/SelectSeatPage"))
const PaymentPage = lazy(() => import("../../pages/user/reservation/PaymentPage"))
const PaymentSuccessPage = lazy(() => import("../../pages/user/reservation/PaymentSuccessPage"))
const ResetPassword = lazy(() => import("../../pages/user/ResetPasswordPage"))

const userRouter = [
    {
        path: "/",
        element: <UserLayout />, //1차 통로
        children : [    
            {
                path:"my",
                element:<MyIndexPage />,
                children: myRouter
            }
        ]
    },
    //TODO : children 생성해서 여기에 detailPage 넣기(myRouter ->  myPageRouter)
    {
        path: "seat-selection/:scheduleId",
        element: <Suspense fallback={<LoadingFallback />}><SelectSeat /></Suspense>,
    },
    {
        path: "tickets/payment",
        element: <Suspense fallback={<LoadingFallback />}><PaymentPage /></Suspense>,
    },
    {
        path: "tickets/success",
        element: <Suspense fallback={<LoadingFallback />}><PaymentSuccessPage /></Suspense>,
    },
    {
        path: "/reset-password",
        element : <Suspense fallback={<LoadingFallback/>}><ResetPassword /></Suspense>
    },
 
];

export default userRouter;
