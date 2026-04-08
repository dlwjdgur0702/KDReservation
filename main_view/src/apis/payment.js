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
    }
};
