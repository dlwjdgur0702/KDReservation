import { lazy, Suspense } from 'react';
import teamRouter from './children/teamRouter';
import scheduleRouter from './children/scheduleRouter';
import stadiumRouter from './children/stadiumRouter';
import { Navigate } from 'react-router-dom';

const DashboardPage = lazy(() => import('../../pages/admin/DashboardPage'));
const TeamIndex = lazy(() => import('../../pages/admin/team/TeamIndex'));
const ScheduleIndex = lazy(() => import('../../pages/admin/schedules/ScheduleIndex'));
const StadiumIndex = lazy(() => import('../../pages/admin/stadium/StadiumIndex'));
const StadiumDetailPage = lazy(() => import('@/pages/admin/stadium/StadiumDetailPage'));
const AddPage = lazy(() => import('@/pages/admin/stadium/AddPage'));

const LoadingFallback = () => <div>Loading...</div>;

export const adminRouter = [
    // {
    //     index: true,
    //     element: <Suspense fallback={<LoadingFallback />}><DashboardPage /></Suspense>
    // },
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
        element: <Suspense fallback={<LoadingFallback />}><StadiumIndex /></Suspense>,
        children: [
            {
                index: true, // /admin/stadiums 접속 시 바로 실행
                element: <Suspense fallback={<LoadingFallback />}><StadiumDetailPage /></Suspense>
            },
            {
                path: "add",
                element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
            }
        ]
    }
]
