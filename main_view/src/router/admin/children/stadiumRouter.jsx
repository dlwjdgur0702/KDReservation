import { lazy, Suspense } from 'react';

const StadiumIndex = lazy(() => import("../../../pages/admin/stadium/StadiumIndex"));
const StadiumDetail = lazy(() => import("../../../pages/admin/stadium/StadiumDetailPage"));

const LoadingFallback = () => <div>Loading...</div>;

const stadiumRouter = [

    {
        path: "", // http://localhost:5173/admin/stadiums
        element: <Suspense fallback={<div>Loading...</div>}><StadiumIndex /></Suspense>
    },
    {
        path: ":id", // http://localhost:5173/admin/stadiums/1
        element: <Suspense fallback={<div>Loading...</div>}><StadiumDetail /></Suspense>
    }
];

export default stadiumRouter;