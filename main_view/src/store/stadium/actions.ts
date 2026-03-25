// src/store/stadium/actions.ts

import {
    getStadiums,
    createStadium,
    deleteStadium,
    updateStadium,
    getMyTeamDefaultStadium,
    // @ts-expect-error - .js file import
} from "../../apis/stadium.js";
import { useStadiumStore } from "./index";

export const stadiumActions = {
    fetchStadiums: async () => {
        const { setLoading, setError, setStadiums } =
            useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getStadiums();
            setStadiums(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 목록 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    create: async (stadiumData: unknown) => {
        const { setLoading, setError, setStadiums } =
            useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            await createStadium(stadiumData);
            const data = await getStadiums();
            setStadiums(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 생성 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    update: async (stadiumId: number, stadiumData: unknown) => {
        const { setLoading, setError, setStadiums } =
            useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            await updateStadium(stadiumId, stadiumData);
            const data = await getStadiums();
            setStadiums(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 수정 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    delete: async (stadiumId: number) => {
        const { setLoading, setError, setStadiums } =
            useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            await deleteStadium(stadiumId);
            const data = await getStadiums();
            setStadiums(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기장 삭제 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    fetchMyTeamDefaultStadium: async () => {
        const { setLoading, setError, setCurrentStadium } =
            useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getMyTeamDefaultStadium();
            setCurrentStadium(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("마이팀 기본 경기장 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    },
};
