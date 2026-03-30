import api from './axios.js';

export const getSeatsBySection = async (sectionId) => {
    const res = await api.get(`/seats/section/${sectionId}`)
    return res.data
}

export const getSeat = async (seatId) => {
    const res = await api.get(`/seats/${seatId}`)
    return res.data
}
/**
 * 특정 구역의 좌석 레이아웃 조회
 * @param {string|number} sectionId 
 */
export const getSeatLayout = async (sectionId) => {
    const response = await api.get(`/seats/section/${sectionId}`);
    return response.data;
};

/**
 * 특정 구역의 좌석 레이아웃 저장/수정
 * @param {string|number} sectionId 
 * @param {object} layoutData 
 */
export const saveSeatLayout = async (sectionId, layoutData) => {
    const response = await api.post(`/seats/section/${sectionId}`, layoutData);
    return response.data;
};
