// src/store/seatSection/selectors.ts

import type { SeatSection } from "../dto/SeatSection";
import { useSeatSectionStore } from "./index";

export const seatSectionSelectors = {
    /**
     * 모든 좌석 섹션 목록
     */
    useSections: () => useSeatSectionStore((state) => state.sections),    

    /**
     * 로딩 상태
     */
    useLoading: () => useSeatSectionStore((state) => state.loading),

    /**
     * 에러 메시지
     */
    useError: () => useSeatSectionStore((state) => state.error),

    
    useSection: () => useSeatSectionStore((state) => state.section),

    useSectionByStore: (id: number) => useSeatSectionStore((state) => {
        return state.sections.find((section: SeatSection) => section.id === id)
    }),
    /**
     * 활성화된 섹션만 필터링
     * 
     */
    useActiveSections: () =>
        useSeatSectionStore((state) =>
            state.sections.filter((section: SeatSection) => section.status === "ACTIVE")
        ),
};
