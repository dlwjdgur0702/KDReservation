// src/store/seatSection/actions.ts


import { 
    createSection,
    getSectionsByStadium,
    getSectionDetail,
    updateSection,
    deleteSection
// @ts-expect-error - .js file import
} from "@/apis/section"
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
            // const data = await getSectionsByStadium(stadiumId);
            
            // --- 더미 데이터 추가 ---
            const data = [
                { id: 1, name: "1층 테이블석", price: 40000, stadiumId },
                { id: 2, name: "2층 내야석", price: 15000, stadiumId },
                { id: 3, name: "외야석", price: 10000, stadiumId },
                { id: 4, name: "그린존", price: 12000, stadiumId },
                { id: 5, name: "홈런커플존", price: 25000, stadiumId }
            ];
            
            setSections(data);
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
        const { setLoading, setError, setSection } = useSeatSectionStore.getState();
        try {
            setLoading(true);
            setError(null);
            // const data = await getSectionDetail(sectionId);
            
            // --- 더미 데이터 추가 ---
            // 실제 데이터 구조에 맞게 seats 포함 (150개 정도)
            const rows = ['A', 'B', 'C', 'D', 'E'];
            const seatsPerRow = 20;
            const dummySeats = [];
            
            rows.forEach((rowName) => {
                for (let i = 1; i <= seatsPerRow; i++) {
                    dummySeats.push({
                        id: (sectionId * 1000) + (rowName.charCodeAt(0) * 100) + i,
                        rowName: rowName,
                        seatNumber: i,
                        status: Math.random() > 0.15 ? 'available' : 'sold',
                        price: 15000 // 기본 가격
                    });
                }
            });

            const data = {
                id: sectionId,
                name: sectionId === 1 ? "1층 테이블석" : "일반석",
                stadiumId: 1,
                seats: dummySeats
            };

            setSection(data)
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
