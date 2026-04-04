import { lazy, Suspense } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/users/UserListPage'));
const LoadingFallback = () => <div>Loading...</div>;

export default [
    {
        path: "", //admin/users 접속
        element: <Suspense fallback={<LoadingFallback />}><ListPage /></Suspense>
    },
    //TODO : DetailPage 작성
];