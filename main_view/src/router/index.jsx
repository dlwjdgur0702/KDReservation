import { createBrowserRouter, Navigate } from 'react-router-dom';
import { adminRouter } from './admin/adminRouter';
import userRouter from './user/userRouter';
import userPublicRouter from './user/userPublicRouter';
import { Suspense } from 'react';
import IndexPage from '../pages/admin/IndexPage';
import LoginPage from '../pages/admin/LoginPage';
import stadiumRouter from './admin/children/stadiumRouter';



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
        element: <Suspense fallback={<div>Loading...</div>}><IndexPage /></Suspense>,
        children: adminRouter
    },
    {
        path: '/admin/login',
        element: <Suspense fallback={<div>Loading...</div>}><LoginPage /></Suspense>,
    },
    {
        path: "admin/stadiums/*", // 👈 뒤에 /* 를 꼭 붙여줘야 합니다!
        children: stadiumRouter
    }
]);
