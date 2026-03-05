import { createBrowserRouter, Navigate } from 'react-router-dom';
import { adminRouter } from './admin/adminRouter';
import userRouter from './user/userRouter';
import userPublicRouter from './user/userPublicRouter';
import { Suspense } from 'react';
import IndexPage from '../pages/admin/IndexPage';



export const router = createBrowserRouter([
    {
        path: '/',
        children: userPublicRouter
    },
    {
        path: '/',
        children: userRouter
    },
    {
        path: '/admin',
        element: <Suspense fallback={<div>Loading...</div>}><IndexPage></IndexPage></Suspense>,
        children: adminRouter
    },
]);
