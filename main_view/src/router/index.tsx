import { createBrowserRouter, Navigate } from 'react-router-dom';

// Pages (to be implemented)
import HomePage from '@/pages/HomePage';
import PerformanceListPage from '@/pages/PerformanceListPage';
import PerformanceDetailPage from '@/pages/PerformanceDetailPage';
import SeatSelectionPage from '@/pages/SeatSelectionPage';
import ReservationPage from '@/pages/ReservationPage';
import PaymentPage from '@/pages/PaymentPage';
import PaymentCompletePage from '@/pages/PaymentCompletePage';
import MyPage from '@/pages/MyPage';
import TicketPage from '@/pages/TicketPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/performances',
    element: <PerformanceListPage />,
  },
  {
    path: '/performances/:id',
    element: <PerformanceDetailPage />,
  },
  {
    path: '/schedules/:scheduleId/seats',
    element: <SeatSelectionPage />,
  },
  {
    path: '/reservation',
    element: <ReservationPage />,
  },
  {
    path: '/payment',
    element: <PaymentPage />,
  },
  {
    path: '/payment/complete',
    element: <PaymentCompletePage />,
  },
  {
    path: '/ticket/:reservationCode',
    element: <TicketPage />,
  },
  {
    path: '/mypage',
    element: <MyPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
