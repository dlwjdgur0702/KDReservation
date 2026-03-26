import { Suspense, lazy } from "react";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;
const My = lazy( () => import("../../pages/user/UserMyPage"))
const SelectSeat = lazy(() => import("../../pages/user/schedule/SelectSeatPage"))

const userRouter = [
    {
        path: "my",
        element: <Suspense fallback={<LoadingFallback />}><My></My></Suspense>,
    },
    {
        path: "seat-selection/:scheduleId",
        element: <Suspense fallback={<LoadingFallback />}><SelectSeat></SelectSeat></Suspense>,
    },
];

export default userRouter;