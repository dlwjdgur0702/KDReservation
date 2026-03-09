import api from './axios.js';

// 팀 목록 조회
export const getTeams = async () => {
    const response = await api.get('/teams');
    return response.data;
};

export const getTeamsWithoutStadiums = async () => {
    const response = await api.get('/teams/without');
    return response.data;
};

// 팀 상세 조회
export const getTeam = async (teamId) => {
    const response = await api.get(`/teams/${teamId}`);
    return response.data;
};

// 팀 생성
export const createTeam = async (teamData) => {
    const response = await api.post('/teams', teamData);
    return response.data;
};

// 팀 수정
export const updateTeam = async (teamId, teamData) => {
    const response = await api.put(`/teams/${teamId}`, teamData);
    return response.data;
};

// 팀 삭제
export const deleteTeam = async (teamId) => {
    const response = await api.delete(`/teams/${teamId}`);
    return response.data;
};
