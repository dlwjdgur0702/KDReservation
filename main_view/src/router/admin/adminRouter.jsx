import { lazy, Suspense } from 'react';
import stadiumRouter from './children/stadiumRouter';
import teamRouter from './children/teamRouter';
import scheduleRouter from './children/scheduleRouter'
import { Navigate } from 'react-router-dom';
import userRouter from './children/userRouter';
import IndexPage from '../../pages/admin/users/IndexPage';

const DashboardPage = lazy(() => import('../../pages/admin/DashboardPage'));
const TeamIndex = lazy(() => import('../../pages/admin/team/TeamIndex'));
const ScheduleIndex = lazy(() => import('../../pages/admin/schedules/ScheduleIndex'));
const StadiumIndex = lazy(() => import('../../pages/admin/stadium/StadiumIndex')); // This might be redundant if StadiumDetail covers list
const UserIndex = lazy( () => import("../../pages/admin/users/IndexPage"))
const ReservationIndex = lazy(() => import('../../pages/admin/reservations/ReservationIndex'));
const ReservationDetailPage = lazy(() => import('../../pages/admin/reservations/ReservationDetailPage'));

const LoadingFallback = () => <div>Loading...</div>;

export const adminRouter = [
    {
        path: 'dash',
        element: <Suspense fallback={<LoadingFallback />}><DashboardPage /></Suspense>
    },
    {
        path: '',
        element: <Navigate replace to='dash'></Navigate>
    },
    {
        path: 'reservations',
        element: <Suspense fallback={<LoadingFallback />}><ReservationIndex /></Suspense>
    },
    {
        path: 'reservations/:id',
        element: <Suspense fallback={<LoadingFallback />}><ReservationDetailPage /></Suspense>
    },
    {
        path: 'teams',
        element: <Suspense fallback={<LoadingFallback />}><TeamIndex /></Suspense>,
        children: teamRouter
    },
    {
        path: 'schedules',
        element: <Suspense fallback={<LoadingFallback />}><ScheduleIndex /></Suspense>,
        children: scheduleRouter
    },
    {
        path: "stadiums",
        // element: <Suspense fallback={<LoadingFallback />}><StadiumIndex /></Suspense>, // Removed redundant StadiumIndex
        element: <Suspense fallback={<LoadingFallback />}><StadiumIndex /></Suspense>, // Use StadiumDetail for list view
        children: stadiumRouter
    },
    {
        // localhost:5173/admin/users
        path: "users",
        element: <Suspense fallback={<LoadingFallback />}><UserIndex /></Suspense>,
        children: userRouter
    },
];
