<<<<<<< HEAD
// main_view/src/store/reservation/selectors.ts
import { useReservationStore } from "./index";

export const reservationSelectors = {
    useReservations: () => useReservationStore((state) => state.reservations),
    useNextCursor: () => useReservationStore((state) => state.nextCursor),
    useHasNext: () => useReservationStore((state) => state.hasNext),
    useIsLoading: () => useReservationStore((state) => state.isLoading),
    useIsFetchingNextPage: () =>
        useReservationStore((state) => state.isFetchingNextPage),
    useError: () => useReservationStore((state) => state.error),
    useCurrentFilter: () => useReservationStore((state) => state.currentFilter),
    useCanLoadMore: () =>
        useReservationStore(
            (state) => state.hasNext && !state.isFetchingNextPage && !!state.nextCursor
        ),
=======
import { useReservationStore } from './index';

export const reservationSelectors = {
    useReservations: () => useReservationStore((state) => state.reservations),
    useSelectedReservation: () => useReservationStore((state) => state.selectedReservation),
    useFilters: () => useReservationStore((state) => state.filters),
    usePagination: () => useReservationStore((state) => state.pagination),
    useLoading: () => useReservationStore((state) => state.loading),
    useError: () => useReservationStore((state) => state.error),
>>>>>>> ljh
};
