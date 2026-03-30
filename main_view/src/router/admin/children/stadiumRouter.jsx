import { lazy, Suspense } from 'react';

// Import components from correct paths
const StadiumDetailPage = lazy(() => import("../../../pages/admin/stadium/StadiumDetailPage")); // For stadium detail view
const StadiumSeatConfigPage = lazy(() => import("../../../pages/admin/stadium/StadiumSeatConfigPage")); // For seat configuration
const AddStadiumPage = lazy(() => import("../../../pages/admin/stadium/AddPage")); // Renamed for clarity
const StadiumSectionAddPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionAddPage")); // For section management base
const StadiumSectionDetailPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionDetailPage")); // Current component name, might be confusing, but keeping for now.
const StadiumSectionModifyPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionModifyPage")); // For section modification

const LoadingFallback = () => <div className="p-10 text-center">Loading...</div>;

const stadiumRouter = [

    {
        path: "add",
        element: <Suspense fallback={<LoadingFallback />}><AddStadiumPage /></Suspense>
    },
    {
        path: "section/:sectionId",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionDetailPage /></Suspense>
    },
    {
        path: ":stadiumId/section/add",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionAddPage /></Suspense>
    },
    {
        path: "section/:sectionId/seats/add",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    },
    {
        path: "section/:sectionId/modify",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionModifyPage /></Suspense>
    },
    {
        path: ":stadiumId",
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetailPage /></Suspense>
    },
    {
        path: "",
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetailPage /></Suspense>
    }
];

export default stadiumRouter;