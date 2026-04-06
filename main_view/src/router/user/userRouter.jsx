import { Suspense, lazy } from "react";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;
const My = lazy( () => import("../../pages/user/UserMyPage"))
const SelectSeat = lazy(() => import("../../pages/user/schedule/SelectSeatPage"))
const ReservationPage = lazy(() => import("../../pages/user/reservation/ReservationPage"))
const PaymentPage = lazy(() => import("../../pages/user/reservation/PaymentPage"))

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
        path: "tickets/reserve/:scheduleId",
        element: <Suspense fallback={<LoadingFallback />}><ReservationPage /></Suspense>,
    },
    {
        path: "tickets/payment",
        element: <Suspense fallback={<LoadingFallback />}><PaymentPage /></Suspense>,
    },
];

export default userRouter;
