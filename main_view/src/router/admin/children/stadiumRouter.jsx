import { lazy, Suspense } from 'react';

const StadiumIndex = lazy(() => import("../../../pages/admin/stadium/StadiumIndex"));
const StadiumDetail = lazy(() => import("../../../pages/admin/stadium/StadiumDetailPage"));
const StadiumSeatConfigPage = lazy(() => import("../../../pages/admin/stadium/StadiumSeatConfigPage"));

const LoadingFallback = () => <div className="p-10 text-center">Loading...</div>;

// stadiumRouter.jsx
const stadiumRouter = [
    {
        path: "", // http://localhost:5173/admin/stadiums 접속 시
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense> // 👈 Index가 아니라 Detail로 변경!
    },
    {
        path: ":id", // http://localhost:5173/admin/stadiums/1
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>
    },
    {
        path: ":id/seats", 
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    }
];

export default stadiumRouter;