import api from './axios.js';

// 팀 목록 조회
export const getTeams = async () => {
    const response = await api.get('/teams');
    return response.data;
};

// getTeamsWithStadiums는 getTeams와 동일 (별칭)
export const getTeamsWithStadiums = getTeams;

// 팀 상세 조회
export const getTeam = async (teamId) => {
    const response = await api.get(`/teams/${teamId}`);
    return response.data;
};

// 내 팀 조회
export const getMyTeam = async () => {
    const response = await api.get('/teams/my');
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

// 경기장 등록
export const registerStadiumToTeam = async (teamId, stadiumId, priority) => {
    const response = await api.post(`/teams/${teamId}/stadiums/${stadiumId}`, {
        priority
    });
    return response.data;
};

// 경기장 해제
export const unregisterStadiumFromTeam = async (teamId, stadiumTeamId) => {
    const response = await api.delete(`/teams/${teamId}/stadiumteams/${stadiumTeamId}`)
    return response.data;
};

// 로고 추가
export const addTeamLogo = async (teamId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/teams/${teamId}/logo`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

// 로고 수정
export const updateTeamLogo = async (teamId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.put(`/teams/${teamId}/logo`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

// 로고 삭제
export const deleteTeamLogo = async (teamId) => {
    const response = await api.delete(`/teams/${teamId}/logo`);
    return response.data;
};