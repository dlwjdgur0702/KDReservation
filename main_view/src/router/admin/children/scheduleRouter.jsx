import { lazy, Suspense } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/schedules/ListPage'));
const LoadingFallback = () => <div>Loading...</div>;

export default [
    {
        index: true,
        element: <Suspense fallback={<LoadingFallback />}><ListPage /></Suspense>
    }
];
