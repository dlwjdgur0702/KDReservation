import api from './axios.js';

// 특정 구장의 구역 목록 조회
export const getSectionsByStadium = async (stadiumId) => {
    const response = await api.get(`/seatsections/stadium/${stadiumId}`);
    return response.data;
};

// 구역 상세 조회
export const getSectionDetail = async (sectionId) => {
    const response = await api.get(`/seatsections/${sectionId}`);
    return response.data;
};

// 구역 생성
export const createSection = async (sectionData) => {
    const response = await api.post('/seatsections', sectionData);
    return response.data;
};

// 구역 수정
export const updateSection = async (sectionId, sectionData) => {
    const response = await api.put(`/seatsections/${sectionId}`, sectionData);
    return response.data;
};

// 구역 삭제
export const deleteSection = async (sectionId) => {
    const response = await api.delete(`/seatsections/${sectionId}`);
    return response.data;
};

// 구역에 좌석 관리
export const saveSeatsToSection = async (sectionId, rows) => {
    const res = await api.post(`/seatsections/${sectionId}/seats`, { rows })
    return res.data
}