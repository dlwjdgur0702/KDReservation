// src/store/seatSection/actions.ts


import { 
    createSection,
    getSectionsByStadium,
    getSectionDetail,
    updateSection,
    deleteSection
// @ts-expect-error - .js file import
} from "@/apis"
import type { SeatSection } from "../dto/SeatSection";
import { useSeatSectionStore } from "./index";

export const seatSectionActions = {
    createSection: async (seatSection: SeatSection) => {
        const { setLoading, setError } = useSeatSectionStore.getState();
        try {
            setLoading(true);
            setError(null);
            const res = await createSection(seatSection);
            return res.data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 정보 저장에 실패했습니다";
            setError(message);
            console.error("좌석 섹션 저장 실패:", err);
            throw err;
        } finally {
            setLoading(false)
        }
    },
    /**
     * 특정 구장의 좌석 섹션 목록 조회
     */
    fetchByStadium: async (stadiumId: number) => {
        const { setLoading, setError, setSections } = useSeatSectionStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await getSectionsByStadium(stadiumId);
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
        const { setLoading, setError, sections, setSections } = useSeatSectionStore.getState();
        try {
            setLoading(true);
            setError(null);
            const data = await getSectionDetail(sectionId);
            const result = sections.map((s) => s.id === data.id ? data : s)
            setSections(result)
            return data
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 상세 조회에 실패했습니다";
            console.error("좌석 섹션 상세 조회 실패:", err);
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    },

    /**
     * 좌석 섹션 수정
     */
    updateSection: async (sectionId: number, section: SeatSection) => {
        const { setLoading, setError } = useSeatSectionStore.getState();
        try {
            setLoading(true);
            setError(null);
            const response = await updateSection(sectionId, section);
            return response.data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 수정에 실패했습니다";
            console.error("좌석 섹션 수정 실패:", err);
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    },
    /**
     * 좌석 섹션 삭제
     */
    deleteSection: async (sectionId: number) => {
        const { setLoading, setError } = useSeatSectionStore.getState();
        try {
            setLoading(true);
            setError(null);
            const response = await deleteSection(sectionId);
            return response.data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "좌석 섹션 수정에 실패했습니다";
            console.error("좌석 섹션 수정 실패:", err);
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    },
};
