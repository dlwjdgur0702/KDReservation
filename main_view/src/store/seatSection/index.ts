// src/store/seatSection/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatSectionState } from "./types";
import type { SeatSection } from "../dto/SeatSection";

interface SeatSectionStateWithActions extends SeatSectionState {
    setSections: (sections: SeatSection[]) => void;
    setSection: (section: SeatSection | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: SeatSectionState = {
    sections: [],
    section: null,
    loading: false,
    error: null,
};

export const useSeatSectionStore = create<SeatSectionStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setSections: (sections) => set({ sections }),
            setSection: (section) => set({ section }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "SeatSectionStore" },
    ),
);
