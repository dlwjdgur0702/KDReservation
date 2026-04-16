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
