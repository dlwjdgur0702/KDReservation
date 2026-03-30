// src/store/stadium/actions.ts

import {
    getStadiums,
    createStadium,
    deleteStadium,
    updateStadium,
    getMyTeamDefaultStadium,
    getMyTeamAllStadiums,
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
    // 구장 정보와 구역 목록을 한 번에(순차적으로) 로드하는 액션 추가
    // fetchStadiumDetailWithSections: async (stadiumId?: number | string) => {
    //     // stadiums를 추가로 꺼내와야 아래 .find 로직에서 사용할 수 있습니다.
    //     const { setLoading, setError, setCurrentStadium, stadiums } = useStadiumStore.getState();
    //     const { fetchSections } = useSectionStore.getState();

    //     try {
    //         setLoading(true);
    //         setError(null);

    //         let stadium;
    //         if (!stadiumId) {
    //             stadium = await getMyTeamDefaultStadium();
    //         } else {
    //             // 이제 위에서 stadiums를 꺼내왔으므로 에러가 나지 않습니다.
    //             stadium = stadiums.find(s => String(s.id) === String(stadiumId));
    //         }

    //         if (stadium) {
    //             setCurrentStadium(stadium);
    //             await fetchSections(stadium.id);
    //         }
    //     } catch (err) {
    //         const message = err instanceof Error ? err.message : "구장 상세 조회 실패";
    //         setError(message);
    //     } finally {
    //         setLoading(false);
    //     }
    // },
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
    fetchMyTeamStadiums: async () => {
        const { setLoading, setError, setStadiums } = useStadiumStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getMyTeamAllStadiums(); // 새로 만든 API 호출
            setStadiums(data); // 가져온 목록을 전역 상태에 저장
        } catch (err) {
            const message = err instanceof Error ? err.message : "마이팀 구장 목록 조회 실패";
            setError(message);
            console.error(err);
        } finally {
            setLoading(false);
        }
    },
};
