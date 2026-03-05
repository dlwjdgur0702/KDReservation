import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';

const HomePage = lazy(() => import('../../../pages/admin/team/HomePage'));

const LoadingFallback = () => <div>Loading...</div>;

const teamRouter = [
    {
        path: '',
        element: <Navigate replace to={'home'}></Navigate>
    },
    {
        path: 'home',
        element: <Suspense fallback={<LoadingFallback />}><HomePage /></Suspense>
    }
]

export default teamRouter;