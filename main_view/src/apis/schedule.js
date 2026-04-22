import api from './axios.js';

// 경기 일정 목록 검색
export const searchSchedules = async (searchParams) => {
    const params = new URLSearchParams();

    // null/undefined 값이 아닌 파라미터만 추가
    if (searchParams.keyword) params.append('keyword', searchParams.keyword);
    if (searchParams.title) params.append('title', searchParams.title);
    if (searchParams.homeTeamId) params.append('homeTeamId', searchParams.homeTeamId);
    if (searchParams.awayTeamId) params.append('awayTeamId', searchParams.awayTeamId);
    if (searchParams.stadiumId) params.append('stadiumId', searchParams.stadiumId);
    if (searchParams.createdAfter) params.append('createdAfter', searchParams.createdAfter);
    if (searchParams.createdBefore) params.append('createdBefore', searchParams.createdBefore);
    if (searchParams.matchDateFrom) params.append('matchDateFrom', searchParams.matchDateFrom);
    if (searchParams.matchDateTo) params.append('matchDateTo', searchParams.matchDateTo);
    if (searchParams.sort) params.append('sort', searchParams.sort);
    if (searchParams.desc !== undefined) params.append('desc', searchParams.desc);
    if (searchParams.page !== undefined) params.append('page', searchParams.page);
    if (searchParams.size !== undefined) params.append('size', searchParams.size);

    const response = await api.get(`/matches/schedules?${params.toString()}`);
    return response.data;
};

// 경기 일정 상세 조회
export const getSchedule = async (id) => {
    try {
        const response = await api.get(`/matches/schedules/${id}`);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
};

// 경기 일정 생성
export const createSchedule = async (scheduleData) => {
    try {
        const response = await api.post('/matches/schedules', scheduleData);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
};

// 경기 일정 수정
export const updateSchedule = async (id, scheduleData) => {
    try {
        const response = await api.put(`/matches/schedules/${id}`, scheduleData);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
};

// 경기 일정 삭제
export const deleteSchedule = async (id) => {
    try {
        const response = await api.delete(`/matches/schedules/${id}`);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
};

// USER 기능
export const getDetailSchedule = async (id) => {
    try {
        const response = await api.get(`/matches/schedules/detail-schedule/${id}`);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
};

/**
 * 다가오는 N일간의 경기 일정 조회
 * @param {number} days - 조회할 일수 (기본값: 10)
 */
export const getUpcomingSchedules = async (days = 10) => {
    const response = await api.get('/matches/schedules/upcoming-days', {
        params: { days }
    });
    return response.data;
}

/**
 * 특정 달의 모든 경기 일정 조회
 * @param {number} year - 연도
 * @param {number} month - 월 (1-12)
 */
export const getSchedulesByMonth = async (year, month) => {
    const response = await api.get('/matches/schedules/by-month', {
        params: { year, month }
    });
    return response.data;
}
