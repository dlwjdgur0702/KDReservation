import { element } from 'prop-types';
import { lazy, Suspense } from 'react'; // 👈 이 줄이 반드시 있어야 해!

const StadiumDetail = lazy(() => import("../../../pages/admin/stadium/StadiumDetailPage"));
const StadiumSeatConfigPage = lazy(() => import("../../../pages/admin/stadium/StadiumSeatConfigPage"));
const AddPage = lazy(() => import("../../../pages/admin/stadium/AddPage"));
const StadiumSectionAddPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionAddPage"));
const StadiumSectionDetailPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionDetailPage"));
const StadiumSectionModifyPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionModifyPage"));

const LoadingFallback = () => <div className="p-10 text-center">Loading...</div>;

const stadiumRouter = [
    {
        path: "",   //기본 페이지
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>
    },
    {
        path: "add", //구장 추가 페이지
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    },
    {
        path: ":id/seats", //섹션에 대한 좌석 추가 페이지
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    },
    {
        path: ":id",    //섹션 상세 페이지
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionDetailPage /></Suspense>
    },
    {
        path: "section",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionAddPage /></Suspense>
    },
    {
        path: ":id/modify",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionModifyPage /></Suspense>
    }
];

export default stadiumRouter;