// src/store/seatSection/actions.ts

// @ts-expect-error - .js file import
import api from "../../apis/axios";
import { useSeatSectionStore } from "./index";

const API_BASE = "/seatsections";

export const seatSectionActions = {
    /**
     * 특정 구장의 좌석 섹션 목록 조회
     */
    fetchByStadium: async (stadiumId: number) => {
        const { setLoading, setError, setSections } = useSeatSectionStore.getState();

        try {
            setLoading(true);
            setError(null);

            const response = await api.get(`${API_BASE}/stadium/${stadiumId}`);
            const data = response.data;

            setSections(data);
            return data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 정보를 불러오는데 실패했습니다";
            setError(message);
            console.error("좌석 섹션 조회 실패:", err);
            throw err;
        } finally {
            setLoading(false);
        }
    },

    /**
     * 좌석 섹션 상세 조회
     */
    fetchById: async (sectionId: number) => {
        try {
            const response = await api.get(`${API_BASE}/${sectionId}`);
            return response.data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 상세 조회에 실패했습니다";
            console.error("좌석 섹션 상세 조회 실패:", err);
            throw new Error(message);
        }
    },
};
