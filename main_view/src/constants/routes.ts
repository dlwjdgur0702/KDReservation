export const ROUTES = {
  HOME: '/',
  PERFORMANCES: '/performances',
  PERFORMANCE_DETAIL: (id: string) => `/performances/${id}`,
  SEAT_SELECTION: (scheduleId: string) => `/schedules/${scheduleId}/seats`,
  RESERVATION: '/reservation',
  PAYMENT: '/payment',
  PAYMENT_COMPLETE: '/payment/complete',
  TICKET: (reservationCode: string) => `/ticket/${reservationCode}`,
  MYPAGE: '/mypage',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;
