// src/store/stadium/sectionStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SectionState, Section } from "./types";
import { 
    getSectionsByStadium, 
    getSectionDetail, 
    createSection, 
    updateSection, 
    deleteSection 
// @ts-expect-error - .js file import
} from "../../apis/section.js";

import { useSectionStore } from "./sectionStore";
import { useSeatStore } from "./seatStore";

interface SectionStoreWithActions extends SectionState {
    setSections: (sections: Section[]) => void;
    setCurrentSection: (section: Section | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    
    // API Actions
    fetchSections: (stadiumId: string | number) => Promise<void>;
    fetchSectionDetail: (sectionId: string | number) => Promise<void>;
    fetchSectionWithSeats: (sectionId: string | number) => Promise<void>;
    addSection: (stadiumId: string | number, sectionData: any) => Promise<void>;
    updateSection: (sectionId: string | number, sectionData: any) => Promise<void>;
    deleteSection: (sectionId: string | number) => Promise<void>;
    
    reset: () => void;
}

const initialState: SectionState = {
    sections: [],
    currentSection: null,
    loading: false,
    error: null,
};

export const useSectionStore = create<SectionStoreWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setSections: (sections) => set({ sections }),
            setCurrentSection: (currentSection) => set({ currentSection }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),

            fetchSections: async (stadiumId) => {
                set({ loading: true, error: null });
                try {
                    const data = await getSectionsByStadium(stadiumId);
                    set({ sections: data, loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "구역 목록 조회 실패";
                    set({ error: message, loading: false });
                }
            },

            fetchSectionDetail: async (sectionId) => {
                set({ loading: true, error: null });
                try {
                    const data = await getSectionDetail(sectionId);
                    set({ currentSection: data, loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "구역 상세 조회 실패";
                    set({ error: message, loading: false });
                }
            },

            fetchSectionWithSeats: async (sectionId) => {
                const { fetchSectionDetail } = useSectionStore.getState();
                const { fetchSeatsForSection } = useSeatStore.getState();
                
                set({ loading: true, error: null });
                try {
                    await fetchSectionDetail(sectionId);
                    await fetchSeatsForSection(sectionId.toString());
                    set({ loading: false });
                } catch (err) {
                    set({ loading: false });
                }
            },
                set({ loading: true, error: null });
                try {
                    // 데이터 가공 로직을 스토어로 이전
                    const submissionData = {
                        ...sectionData,
                        price: parseInt(sectionData.price),
                        priceMultiplier: 1.0,
                        stadium: { id: parseInt(stadiumId.toString()) }
                    };
                    await createSection(submissionData);
                    set({ loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "구역 추가 실패";
                    set({ error: message, loading: false });
                    throw err;
                }
            },

            updateSection: async (sectionId, sectionData) => {
                set({ loading: true, error: null });
                try {
                    // 데이터 가공 로직을 스토어로 이전 (필요 시 stadium 정보 포함)
                    const submissionData = {
                        ...sectionData,
                        price: parseInt(sectionData.price),
                    };
                    await updateSection(sectionId, submissionData);
                    set({ loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "구역 수정 실패";
                    set({ error: message, loading: false });
                    throw err;
                }
            },

            deleteSection: async (sectionId) => {
                set({ loading: true, error: null });
                try {
                    await deleteSection(sectionId);
                    set({ loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "구역 삭제 실패";
                    set({ error: message, loading: false });
                    throw err;
                }
            },

            reset: () => set(initialState),
        }),
        { name: "SectionStore" },
    ),
);
