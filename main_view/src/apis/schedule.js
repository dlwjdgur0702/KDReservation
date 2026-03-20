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
    if (searchParams.sort) params.append('sort', searchParams.sort);
    if (searchParams.isDesc !== undefined) params.append('isDesc', searchParams.isDesc);
    if (searchParams.page !== undefined) params.append('page', searchParams.page);
    if (searchParams.size !== undefined) params.append('size', searchParams.size);

    const response = await api.get(`/matches/schedules?${params.toString()}`);
    return response.data;
};

// 경기 일정 상세 조회
export const getSchedule = async (id) => {
    const response = await api.get(`/matches/schedules/${id}`);
    return response.data;
};

// 경기 일정 생성
export const createSchedule = async (scheduleData) => {
    const response = await api.post('/matches/schedules', scheduleData);
    return response.data;
};

// 경기 일정 수정
export const updateSchedule = async (id, scheduleData) => {
    const response = await api.put(`/matches/schedules/${id}`, scheduleData);
    return response.data;
};

// 경기 일정 삭제
export const deleteSchedule = async (id) => {
    const response = await api.delete(`/matches/schedules/${id}`);
    return response.data;
};
