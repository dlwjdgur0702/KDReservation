import { Suspense, lazy } from "react";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;
const My = lazy( () => import("../../pages/user/UserMyPage"))
const SelectSeat = lazy(() => import("../../pages/user/schedule/SelectSeatPage"))
const PaymentPage = lazy(() => import("../../pages/user/reservation/PaymentPage"))
const PaymentSuccessPage = lazy(() => import("../../pages/user/reservation/PaymentSuccessPage"))

const userRouter = [
    {
        path: "my",
        element: <Suspense fallback={<LoadingFallback />}><My /></Suspense>,
    },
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
    }
];

export default userRouter;
