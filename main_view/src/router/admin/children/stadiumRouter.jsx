import { lazy, Suspense } from 'react'; // 👈 이 줄이 반드시 있어야 해!

const StadiumDetail = lazy(() => import("../../../pages/admin/stadium/StadiumDetailPage"));
const StadiumSeatConfigPage = lazy(() => import("../../../pages/admin/stadium/StadiumSeatConfigPage"));
const AddPage = lazy(() => import("../../../pages/admin/stadium/AddPage"));

const LoadingFallback = () => <div className="p-10 text-center">Loading...</div>;

const stadiumRouter = [
    {
        path: "",
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>
    },
    {
        path: "add", 
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    },
    {
        path: ":id/seats", 
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    },
    {
        path: ":id",
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>
    }
];

export default stadiumRouter;