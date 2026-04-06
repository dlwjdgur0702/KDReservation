import { createBrowserRouter, Navigate } from 'react-router-dom';
import { adminRouter } from './admin/adminRouter';
import userRouter from './user/userRouter';
import userPublicRouter from './user/userPublicRouter';
import { Suspense } from 'react';
import IndexPage from '../pages/admin/IndexPage';
import LoginPage from '../pages/admin/LoginPage';
// @ts-expect-error - .jsx file import
import { ProtectedRoute, UserProtectedRoute } from '@/components/auth';
// @ts-expect-error - .jsx file import
import MagicLinkPage from '../pages/auth/MagicLinkPage';
import UserIndexPage from '../pages/user/UserIndexPage';



export const router = createBrowserRouter([
    {
        path: '/',
        children: userPublicRouter
    },
    {
        path: '/',
        element: <Suspense fallback={<div>Loading...</div>}>
                <UserProtectedRoute>
                    <UserIndexPage />
                </UserProtectedRoute>
            </Suspense>,
        children: userRouter
    },
    {
        path: '/admin',
        element: (
            <Suspense fallback={<div>Loading...</div>}>
                <ProtectedRoute>
                    <IndexPage />
                </ProtectedRoute>
            </Suspense>
        ),
        children: adminRouter
    },
    {
        path: '/admin/login',
        element: (
            <Suspense fallback={<div>Loading...</div>}>
                <LoginPage />
            </Suspense>
        )
    },
    {
        path: '/auth/magic-link',
        element: (
            <Suspense fallback={<div>Loading...</div>}>
                <MagicLinkPage />
            </Suspense>
        )
    }
]);
