import { useReservationStore } from './index';

export const reservationSelectors = {
    useReservations: () => useReservationStore((state) => state.reservations),
    useSelectedReservation: () => useReservationStore((state) => state.selectedReservation),
    useFilters: () => useReservationStore((state) => state.filters),
    usePagination: () => useReservationStore((state) => state.pagination),
    useLoading: () => useReservationStore((state) => state.loading),
    useError: () => useReservationStore((state) => state.error),
};
