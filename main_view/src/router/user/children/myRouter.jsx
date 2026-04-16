import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";

const LoadingFallback = () => <div>Loading...</div>

const MyReservation = lazy(() => import("../../../pages/user/profile/MyReservationPage"))
const MyProfile = lazy(() => import('../../../pages/user/profile/MyProfilePage'))
const MyReservationDetail = lazy(() => import('../../../pages/user/profile/MyReservationDetailPage'))

const myRouter = [
    {
        path: '',
        element: <Navigate replace to='profile'></Navigate>
    },
    {   
        path: "reservation",
        element: (<Suspense fallback={<LoadingFallback />}><MyReservation /></Suspense>),
    },
    {
        path: "reservation/:reservationId",
        element: (<Suspense fallback={<LoadingFallback />}><MyReservationDetail /></Suspense>),
    },
    {
        path: "profile",
        element: (<Suspense fallback={<LoadingFallback />}><MyProfile /></Suspense>)
    },

];


export default myRouter;