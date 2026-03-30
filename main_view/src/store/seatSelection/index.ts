// src/store/seatSelection/index.ts

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatSelectionState, SeatSelectionActions } from "./types";
import type { SeatStatus, SeatWithStatus, ScheduleSeatMessage } from "./types";

export type SeatSelectionStore = SeatSelectionState & SeatSelectionActions;

// Re-export types for convenience
export type { SeatStatus, SeatWithStatus, ScheduleSeatMessage };

const initialState: SeatSelectionState = {
    scheduleId: null,
    schedule: null,
    sections: [],
    selectedSectionId: null,
    seats: [],
    lockedSeats: new Set<number>(),
    selectedSeats: [],
    viewState: "initial",
    loading: {
        sections: false,
        seats: false,
        lock: false,
    },
    error: {
        sections: null,
        seats: null,
        lock: null,
    },
};

export const useSeatSelectionStore = create<SeatSelectionStore>()(
    devtools(
        (set) => ({
            // ============================================
            // Initial State
            // ============================================
            ...initialState,

            // ============================================
            // Schedule Actions
            // ============================================
            setScheduleId: (id) => set({ scheduleId: id }),
            setSchedule: (schedule) => set({ schedule }),

            // ============================================
            // Section Actions
            // ============================================
            setSections: (sections) => set({ sections }),

            setSelectedSectionId: (id) => {
                set(() => ({
                    selectedSectionId: id,
                    viewState: id ? "split" : "initial",
                    // 섹션 변경 시 선택 좌석 초기화
                    selectedSeats: [],
                    seats: [],
                }));
            },

            // ============================================
            // Seat Actions
            // ============================================
            setSeats: (seats) => set({ seats }),

            addSelectedSeat: (seat) =>
                set((state) => ({
                    selectedSeats: [...state.selectedSeats, seat],
                })),

            removeSelectedSeat: (seatId) =>
                set((state) => ({
                    selectedSeats: state.selectedSeats.filter(
                        (s) => s.id !== seatId,
                    ),
                })),

            clearSelectedSeats: () => set({ selectedSeats: [] }),

            toggleSeat: (seat) =>
                set((state) => {
                    const exists = state.selectedSeats.find(
                        (s) => s.id === seat.id,
                    );
                    if (exists) {
                        return {
                            selectedSeats: state.selectedSeats.filter(
                                (s) => s.id !== seat.id,
                            ),
                        };
                    } else {
                        return {
                            selectedSeats: [...state.selectedSeats, seat],
                        };
                    }
                }),

            // ============================================
            // Locked Seats Actions (WebSocket)
            // ============================================
            addLockedSeat: (seatId) =>
                set((state) => {
                    const newSet = new Set(state.lockedSeats);
                    newSet.add(seatId);
                    return { lockedSeats: newSet };
                }),

            removeLockedSeat: (seatId) =>
                set((state) => {
                    const newSet = new Set(state.lockedSeats);
                    newSet.delete(seatId);
                    return { lockedSeats: newSet };
                }),

            setLockedSeats: (seatIds) =>
                set({
                    lockedSeats: new Set(seatIds),
                }),

            // ============================================
            // UI State Actions
            // ============================================
            setViewState: (state) => set({ viewState: state }),

            // ============================================
            // Loading & Error Actions
            // ============================================
            setLoading: (key, value) =>
                set((state) => ({
                    loading: { ...state.loading, [key]: value },
                })),

            setError: (key, value) =>
                set((state) => ({
                    error: { ...state.error, [key]: value },
                })),

            // ============================================
            // Reset
            // ============================================
            reset: () =>
                set({
                    scheduleId: null,
                    schedule: null,
                    sections: [],
                    selectedSectionId: null,
                    seats: [],
                    lockedSeats: new Set<number>(),
                    selectedSeats: [],
                    viewState: "initial",
                    loading: {
                        sections: false,
                        seats: false,
                        lock: false,
                    },
                    error: {
                        sections: null,
                        seats: null,
                        lock: null,
                    },
                }),
        }),
        { name: "SeatSelectionStore" },
    ),
);
