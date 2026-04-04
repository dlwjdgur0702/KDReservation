import axiosInstance from "./axios";

/**
 * 관리자용 예약 목록 조회 (페이징/검색/필터)
 * @param {Object} params - page, size, category, term, team, stadium, date
 */
export const getAdminReservations = async (params) => {
    try {
        const response = await axiosInstance.get('/api/v1/reservations/admin', { params });
        return response.data;
    } catch (error) {
        console.error('Failed to fetch admin reservations:', error);
        throw error;
    }
};

/**
 * 특정 예약 상세 조회
 */
export const getReservationDetail = async (id) => {
    try {
        const response = await axiosInstance.get(`/api/v1/reservations/${id}`);
        return response.data;
    } catch (error) {
        console.error('Failed to fetch reservation detail:', error);
        throw error;
    }
};
