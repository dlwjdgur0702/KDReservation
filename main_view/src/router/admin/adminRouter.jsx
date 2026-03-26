import { lazy, Suspense } from 'react';
import stadiumRouter from './children/stadiumRouter';
import { Navigate } from 'react-router-dom';

const DashboardPage = lazy(() => import('../../pages/admin/DashboardPage'));
const TeamIndex = lazy(() => import('../../pages/admin/team/TeamIndex'));
const ScheduleIndex = lazy(() => import('../../pages/admin/schedules/ScheduleIndex'));
// const StadiumIndex = lazy(() => import('../../pages/admin/stadium/StadiumIndex')); // This might be redundant if StadiumDetail covers list
const StadiumDetail = lazy(() => import('@/pages/admin/stadium/StadiumDetail')); // Assuming this is the list view
const StadiumDetailPage = lazy(() => import('@/pages/admin/stadium/StadiumDetailPage')); // For stadium detail
const AddPage = lazy(() => import('@/pages/admin/stadium/AddPage'));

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
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>, // Use StadiumDetail for list view
        children: stadiumRouter
    }
]
