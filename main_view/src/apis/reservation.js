import axios from './axios';

export const reservationApi = {
    // 1. 예약 생성 (좌석 점유)
    createReservation: async (data) => {
        const response = await axios.post('/reservations/create', data);
        return response.data;
    },

    // 2. 결제 확정 (ID 기준)
    confirmPayment: async (id, impUid, payMethod) => {
        const response = await axios.post(`/reservations/${id}/confirm`, {
            impUid,
            payMethod
        });
        return response.data;
    },

    // 3. 결제 확정 (예약 코드 기준 - 토스 등 리다이렉트용)
    confirmPaymentByCode: async (reservationCode, impUid, payMethod, userId) => {
        const response = await axios.post(`/reservations/confirm-by-code`, {
            merchantUid: reservationCode,
            impUid,
            payMethod,
            userId
        });
        return response.data;
    },

    // 4. 예약 취소
    cancelReservation: async (id) => {
        const response = await axios.post(`/reservations/${id}/cancel`);
        return response.data;
    },

    // 5. 예약 상세 조회
    getReservationById: async (id) => {
        const response = await axios.get(`/reservations/${id}`);
        return response.data;
    },

    // 6. 관리자 전체 예약 조회
    getAdminReservations: async (params) => {
        const response = await axios.get('/reservations/admin/all', { params });
        return response.data;
    },

    // 7. 내 예약 내역 조회 (마이페이지)
    getMyReservations: async (params = {}) => {
        const response = await axios.get('/reservations/my', { params });
        return response.data;
    },

    // 이번 달 예약 현황
    getReservationCountOnMonth: async () => {
        const response = await axios.get('/admin/dash/reservation/count');
        return response.data;
    },

    // 이번 달 INCOME 현황
    getTotalRevenueOnMonth: async () => {
        const response = await axios.get('/admin/dash/reservation/total-revenue');
        return response.data;
    },
};
