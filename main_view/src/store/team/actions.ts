// src/store/team/actions.ts

import type { CreateTeamRequest } from "@/apis/dtos/CreateTeamRequest.js";
import {
    getTeams,
    getTeam,
    createTeam,
    deleteTeam,
    getTeamsWithStadiums,
    registerStadiumToTeam,
    unregisterStadiumFromTeam,
    updateStadiumToTeam,
    // @ts-expect-error - .js file import
} from "../../apis/team.js";
import { useTeamStore } from "./index";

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
    fetchTeamsWithStadiums: async () => {
        const { setLoading, setError, setTeamsWithStadiums } =
            useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getTeamsWithStadiums();
            setTeamsWithStadiums(data);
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
    fetchTeamById: async (teamId: number) => {
        const { setTeamsWithStadiums, teamsWithStadiums } =
            useTeamStore.getState();

        await teamTryActionController(async () => {
            const team = await getTeam(teamId);
            const result = teamsWithStadiums.map((t) =>
                t.id === team.id ? team : t
            );
            setTeamsWithStadiums(result);
        });
    },
    create: async (teamData: CreateTeamRequest) => {
        const { setLoading, setError, setTeams, setTeamsWithStadiums } =
            useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            await createTeam(teamData);
            const data = await getTeamsWithStadiums();
            setTeams(data);
            setTeamsWithStadiums(data);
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
    delete: async (teamId: number) => {
        const { setLoading, setError, setTeams, setTeamsWithStadiums } =
            useTeamStore.getState();

        try {
            setLoading(true);
            setError(null);
            await deleteTeam(teamId);
            const data = await getTeamsWithStadiums();
            setTeams(data);
            setTeamsWithStadiums(data);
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

    registerStadium: async (
        teamId: number,
        stadiumId: number,
        isHome: boolean,
        priority: number,
    ) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);

            await registerStadiumToTeam(teamId, stadiumId, isHome, priority);
            // 팀 데이터 갱신은 페이지에서 fetchTeam 호출로 처리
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

    unregisterStadium: async (stadiumTeamId: number) => {
        const { setError } = useTeamStore.getState();

        try {
            setError(null);
            await unregisterStadiumFromTeam(stadiumTeamId);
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

    updateStadiumTeam: async (
        stadiumTeamId: number,
        data: { isHome?: boolean; priority?: number },
    ) => {
        const { setError } = useTeamStore.getState();

        try {
            await updateStadiumToTeam(
                stadiumTeamId,
                data.isHome,
                data.priority,
            );
            setError(null);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("StadiumTeam 수정 실패:", err);
            throw err;
        }
    },
};
