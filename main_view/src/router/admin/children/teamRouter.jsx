import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import AddPage from '../../../pages/admin/team/AddPage';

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
    },
    {
        path: 'add',
        element: <Suspense fallback={<LoadingFallback />}><AddPage></AddPage></Suspense>
    }
]

export default teamRouter;