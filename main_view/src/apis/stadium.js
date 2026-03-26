import api from './axios.js';

// 경기장 생성
export const createStadium = async (stadiumData) => {
    const response = await api.post('/stadiums', stadiumData);
    return response.data;
};

// 경기장 목록 조회
export const getStadiums = async () => {
    const response = await api.get('/stadiums');
    return response.data;
};

// 경기장 상세 조회
export const getStadium = async (stadiumId) => {
    const response = await api.get(`/stadiums/${stadiumId}`);
    return response.data;
};

// 경기장 수정
export const updateStadium = async (stadiumId, stadiumData) => {
    const response = await api.put(`/stadiums/${stadiumId}`, stadiumData);
    return response.data;
};

// 경기장 삭제
export const deleteStadium = async (stadiumId) => {
    const response = await api.delete(`/stadiums/${stadiumId}`);
    return response.data;
};

// 마이팀의 기본 경기장 조회
export const getMyTeamDefaultStadium = async () => {
    const response = await api.get('/stadiums/my-team/default');
    return response.data;
};

export const getMyTeamAllStadiums = async () => {
    const response = await api.get('/stadiums/my-team/list');
    return response.data;
}
