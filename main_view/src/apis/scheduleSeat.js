import axios from './axios';

export const scheduleSeatApi = {
    // 특정 일정 + 특정 구역의 좌석 현황 조회
    getSeatsStatus: async (scheduleId, sectionId) => {
        const response = await axios.get(`/schedule-seats/match/${scheduleId}/section/${sectionId}`);
        return response.data;
    }
};
