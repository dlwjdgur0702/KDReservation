import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";

const LoadingFallback = () => <div>Loading...</div>

const MyReservation = lazy(() => import("../../../pages/user/profile/MyReservationPage"))
// const MyProfile= lazy(() => import('../../../pages/user/UserMyProfilePage'))

const myRouter = [
    {
        path: '',
        element: <Navigate replace to='reservation'></Navigate>
    },
    {   
        path: "reservation",
        element: (<Suspense fallback={<LoadingFallback />}><MyReservation /></Suspense>),
    }
];


export default myRouter;