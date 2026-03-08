import { lazy } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/schedules/ListPage'));

export default [
    {
        index: true,
        element: <ListPage />
    }
];
