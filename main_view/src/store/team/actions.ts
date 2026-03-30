// src/store/team/actions.ts
import {
    getTeams,
    getTeam,
    createTeam,
    deleteTeam,
    registerStadiumToTeam,
    unregisterStadiumFromTeam,
    addTeamLogo,
    updateTeamLogo,
    deleteTeamLogo,
    // @ts-expect-error - .js file import
} from "../../apis/team.js";
import { useTeamStore } from "./index";
import type { TeamRequest } from "./types.js";

const teamTryActionController = async (action: () => Promise<void>) => {
    const { setLoading, setError } = useTeamStore.getState();

    try {
        setLoading(true);
        setError(null);
        await action();
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : "알 수 없는 오류가 발생했습니다";
        setError(message);
        console.error("팀 작업 실패:", err);
    } finally {
        setLoading(false);
    }
};

export const teamActions = {
    fetchTeams: async () => {
        const { setLoading, setError, setTeams } = useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getTeams();
            setTeams(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("팀 목록 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    },

    fetchTeamById: async (teamId: string | number) => {
        const { setTeams, teams } = useTeamStore.getState();

        await teamTryActionController(async () => {
            const team = await getTeam(Number(teamId));
            const existingIndex = teams.findIndex((t) => t.id === team.id);

            if (existingIndex >= 0) {
                // 기존 팀이 있으면 업데이트
                const result = [...teams];
                result[existingIndex] = team;
                setTeams(result);
            } else {
                // 기존 팀이 없으면 추가
                setTeams([...teams, team]);
            }
        });
    },

    create: async (teamData: TeamRequest) => {
        const { setLoading, setError, setTeams } = useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            await createTeam(teamData);
            const data = await getTeams();
            setTeams(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("팀 생성 실패:", err);
        } finally {
            setLoading(false);
        }
    },

    delete: async (teamId: number) => {
        const { setLoading, setError, setTeams } = useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            await deleteTeam(teamId);
            const data = await getTeams();
            setTeams(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("팀 삭제 실패:", err);
        } finally {
            setLoading(false);
        }
    },

    registerStadium: async (
        teamId: number,
        stadiumId: number,
        priority: number,
    ) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await registerStadiumToTeam(teamId, stadiumId, priority);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 등록 실패:", err);
            throw err;
        }
    },

    unregisterStadium: async (teamId: number, stadiumTeamId: number) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await unregisterStadiumFromTeam(teamId, stadiumTeamId);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 해제 실패:", err);
            throw err;
        }
    },

    // 로고 관련 액션
    addLogo: async (teamId: number, file: File) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await addTeamLogo(teamId, file);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("로고 추가 실패:", err);
            throw err;
        }
    },

    updateLogo: async (teamId: number, file: File) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await updateTeamLogo(teamId, file);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("로고 수정 실패:", err);
            throw err;
        }
    },

    deleteLogo: async (teamId: number) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await deleteTeamLogo(teamId);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("로고 삭제 실패:", err);
            throw err;
        }
    },
};
