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
import { useSectionStore } from "./sectionStore";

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
    // 구장 정보와 구역 목록을 한 번에(순차적으로) 로드하는 액션 추가
    fetchStadiumDetailWithSections: async (stadiumId?: number | string) => {
        const { setLoading, setError, setCurrentStadium } = useStadiumStore.getState();
        const { fetchSections } = useSectionStore.getState();

        try {
            setLoading(true);
            setError(null);

            let stadium;
            if (!stadiumId) {
                // ID가 없으면 마이팀의 기본 구장 조회
                stadium = await getMyTeamDefaultStadium();
            } else {
                // ID가 있으면 특정 구장 상세 조회 (필요 시 API 추가, 현재는 기본 구장 로직 활용)
                stadium = await getMyTeamDefaultStadium(); // 임시: 상세 조회 API가 구현되면 교체 가능
            }

            if (stadium) {
                setCurrentStadium(stadium);
                await fetchSections(stadium.id);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : "구장 상세 조회 실패";
            setError(message);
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
