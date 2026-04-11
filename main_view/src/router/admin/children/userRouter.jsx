import { element } from 'prop-types';
import { lazy, Suspense } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/users/UserListPage'));
const DetailPage = lazy(() => import('../../../pages/admin/users/UserDetailPage'));
const LoadingFallback = () => <div>Loading...</div>;

export default [
    {
        path: "", //admin/users 접속
        element: <Suspense fallback={<LoadingFallback />}><ListPage /></Suspense>
    },
    {
        path: ":id", //admin/users/{id} 접속
        element : <Suspense fallback={<LoadingFallback />}><DetailPage/></Suspense>
    },
];