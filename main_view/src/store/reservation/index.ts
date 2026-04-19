<<<<<<< HEAD
// main_view/src/store/reservation/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { ReservationState, Reservation, ReservationStatus } from "./types";

interface ReservationStateWithActions extends ReservationState {
    // 데이터 관리
    setReservations: (reservations: Reservation[]) => void;
    appendReservations: (reservations: Reservation[]) => void;
    setNextCursor: (cursor: string | null) => void;
    setHasNext: (hasNext: boolean) => void;

    // 로딩 상태
    setIsLoading: (loading: boolean) => void;
    setIsFetchingNextPage: (loading: boolean) => void;

    // 에러
    setError: (error: string | null) => void;

    // 필터
    setCurrentFilter: (filter: ReservationStatus[] | null) => void;

    // 초기화
    reset: () => void;
}

const initialState: ReservationState = {
    reservations: [],
    nextCursor: null,
    hasNext: true,
    isLoading: false,
    isFetchingNextPage: false,
    error: null,
    currentFilter: null,
};

export const useReservationStore = create<ReservationStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,

            setReservations: (reservations) => set({ reservations }),

            appendReservations: (newReservations) =>
                set((state) => ({
                    reservations: [...state.reservations, ...newReservations],
                })),

            setNextCursor: (cursor) => set({ nextCursor: cursor }),

            setHasNext: (hasNext) => set({ hasNext }),

            setIsLoading: (isLoading) => set({ isLoading }),

            setIsFetchingNextPage: (isFetchingNextPage) =>
                set({ isFetchingNextPage }),

            setError: (error) => set({ error }),

            setCurrentFilter: (currentFilter) => set({ currentFilter }),

            reset: () => set(initialState),
        }),
        { name: "ReservationStore" },
    ),
);
=======
import { create } from 'zustand';
import type { ReservationState, Reservation, ReservationFilters, Pagination } from './types';

export const useReservationStore = create<ReservationState>((set) => ({
    reservations: [],
    selectedReservation: null,
    filters: {
        page: 0,
        size: 10,
    },
    pagination: {
        totalElements: 0,
        totalPages: 0,
        currentPage: 0,
        size: 10,
    },
    loading: false,
    error: null,

    setReservations: (reservations) => set({ reservations }),
    setSelectedReservation: (selectedReservation) => set({ selectedReservation }),
    setFilters: (newFilters) => set((state) => ({ 
        filters: { ...state.filters, ...newFilters } 
    })),
    setPagination: (pagination) => set({ pagination }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    resetFilters: () => set({
        filters: { page: 0, size: 10 }
    }),
}));
>>>>>>> ljh
