// src/store/stadium/sectionStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SectionState, Section } from "./types";

interface SectionStoreWithActions extends SectionState {
    setSections: (sections: Section[]) => void;
    setCurrentSection: (section: Section | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    
    // API Actions (Mocked for now)
    fetchSections: (stadiumId: string) => Promise<void>;
    fetchSectionDetail: (sectionId: string) => Promise<void>;
    addSection: (stadiumId: string, sectionData: Partial<Section>) => Promise<void>;
    updateSection: (sectionId: string, sectionData: Partial<Section>) => Promise<void>;
    deleteSection: (sectionId: string) => Promise<void>;
    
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
        (set, get) => ({
            ...initialState,
            setSections: (sections) => set({ sections }),
            setCurrentSection: (currentSection) => set({ currentSection }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),

            fetchSections: async (stadiumId) => {
                set({ loading: true });
                // Mock API call
                setTimeout(() => {
                    const mockSections = [
                        { id: 1, name: "내야 B4", seats: 52, price: 72000, status: "정상", floor: "2" }
                    ];
                    set({ sections: mockSections, loading: false });
                }, 500);
            },

            fetchSectionDetail: async (sectionId) => {
                set({ loading: true });
                // Mock API call
                setTimeout(() => {
                    const mockDetail = { id: parseInt(sectionId), name: "내야 B4", floor: "2", price: 72000, status: "정상", seats: 52 };
                    set({ currentSection: mockDetail, loading: false });
                }, 500);
            },

            addSection: async (stadiumId, sectionData) => {
                set({ loading: true });
                console.log("Adding section to stadium:", stadiumId, sectionData);
                // Mock API call
                setTimeout(() => {
                    set({ loading: false });
                    alert("구역이 추가되었습니다.");
                }, 500);
            },

            updateSection: async (sectionId, sectionData) => {
                set({ loading: true });
                console.log("Updating section:", sectionId, sectionData);
                // Mock API call
                setTimeout(() => {
                    set({ loading: false });
                    alert("구역 정보가 수정되었습니다.");
                }, 500);
            },

            deleteSection: async (sectionId) => {
                set({ loading: true });
                console.log("Deleting section:", sectionId);
                // Mock API call
                setTimeout(() => {
                    set({ loading: false });
                    alert("구역이 삭제되었습니다.");
                }, 500);
            },

            reset: () => set(initialState),
        }),
        { name: "SectionStore" },
    ),
);
