import { lazy, Suspense } from 'react';

const HomePage = lazy(() => import('../../../pages/admin/team/HomePage'))
const AddPage = lazy(() => import('../../../pages/admin/team/AddPage'))
const DetailPage = lazy(() => import('../../../pages/admin/team/DetailPage'))
const EditPage = lazy(() => import('../../../pages/admin/team/EditPage'))

const LoadingFallback = () => <div>Loading...</div>;

const teamRouter = [
    {
        path: '',
        element: <Suspense fallback={<LoadingFallback />}><HomePage /></Suspense>
    },
    {
        path: 'add',
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    },
    {
        path: ':teamId',
        element: <Suspense fallback={<LoadingFallback />}><DetailPage /></Suspense>
    },
    {
        path: ':teamId/edit',
        element: <Suspense fallback={<LoadingFallback />}><EditPage /></Suspense>
    }
]

export default teamRouter;