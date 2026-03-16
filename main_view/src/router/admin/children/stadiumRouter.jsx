import { lazy, Suspense } from 'react';

const AddPage = lazy(() => import('../../../pages/admin/stadium/AddPage'))

const LoadingFallback = () => <div>Loading...</div>;

const stadiumRouter = [
    {
        path: 'add',
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    }
]

export default stadiumRouter;
