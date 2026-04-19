// main_view/src/store/reservation/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { ReservationState, Reservation, ReservationStatus, ReservationFilters, Pagination } from "./types";

interface ReservationStateWithActions extends ReservationState {
    // 데이터 관리
    setReservations: (reservations: Reservation[]) => void;
    appendReservations: (reservations: Reservation[]) => void;
    setNextCursor: (cursor: string | null) => void;
    setHasNext: (hasNext: boolean) => void;

    // 로딩 상태
    setLoading: (loading: boolean) => void;
    setIsFetchingNextPage: (loading: boolean) => void;

    // 에러
    setError: (error: string | null) => void;

    // 필터
    setCurrentFilter: (filter: ReservationStatus[] | null) => void;

    // 검색 필터
    setSearchFilters: (filters: ReservationFilters | null) => void;
    resetSearchFilters: () => void;

    // 페이징
    setPagination: (pagination: Pagination) => void;

    // 초기화
    reset: () => void;
}

const initialState: ReservationState = {
    reservations: [],
    nextCursor: null,
    hasNext: true,
    loading: false,
    isFetchingNextPage: false,
    error: null,
    currentFilter: null,
    searchFilters: null,
    pagination: {
        totalElements: 0,
        totalPages: 0,
        currentPage: 1,
        size: 10,
    }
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

            setLoading: (loading) => set({ loading }),

            setIsFetchingNextPage: (isFetchingNextPage) =>
                set({ isFetchingNextPage }),

            setError: (error) => set({ error }),

            setCurrentFilter: (currentFilter) => set({ currentFilter }),

            reset: () => set(initialState),
        }),
        { name: "ReservationStore" },
    ),
);
