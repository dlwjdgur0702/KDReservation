// src/store/seatSelection/index.ts

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatSelectionState, SeatSelectionActions } from "./types";

export type SeatSelectionStore = SeatSelectionState & SeatSelectionActions;


const initialState: SeatSelectionState = {
    
    viewState: "initial",
};

export const useSeatSelectionStore = create<SeatSelectionStore>()(
    devtools(
        (set) => ({
            // ============================================
            // Initial State
            // ============================================
            ...initialState,

            
            // ============================================
            // UI State Actions
            // ============================================
            setViewState: (state) => set({ viewState: state }),

            // ============================================
            // Reset
            // ============================================
            reset: () =>
                set(initialState),
        }),
        { name: "SeatSelectionStore" },
    ),
);
