import { lazy, Suspense } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/schedules/ListPage'));
const AddPage = lazy(() => import('../../../pages/admin/schedules/AddPage'));
const LoadingFallback = () => <div>Loading...</div>;

export default [
    {
        index: true,
        element: <Suspense fallback={<LoadingFallback />}><ListPage /></Suspense>
    },
    {
        path: 'new',
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    }
];
