import axios from './axios';

export const seatSectionApi = {
    // 경기장별 구역 목록 조회
    getSectionsByStadium: async (stadiumId) => {
        const response = await axios.get(`/seatsections/stadium/${stadiumId}`);
        return response.data;
    }
};
