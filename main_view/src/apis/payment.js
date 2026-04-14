import axios from './axios';

export const paymentApi = {
    // 결제 정보 계산
    calculatePayment: async (data) => {
        const response = await axios.post('/payments/calculate', data);
        return response.data;
    },
    // 결제 요청
    requestPayment: async (data) => {
        const response = await axios.post('/payments/request', data);
        return response.data;
    },
    // 환불 요청 (추가)
    refundReservation: async (reservationId, userId, reason = "고객 변심") => {
        const response = await axios.post(`/refunds/${reservationId}`, {
            userId,
            reason
        });
        return response.data;
    }
};
