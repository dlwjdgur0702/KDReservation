// main_view/src/store/reservation/selectors.ts
import { useReservationStore } from "./index";

export const reservationSelectors = {
    useReservations: () => useReservationStore((state) => state.reservations),
    useNextCursor: () => useReservationStore((state) => state.nextCursor),
    useHasNext: () => useReservationStore((state) => state.hasNext),
    useLoading: () => useReservationStore((state) => state.loading),
    useIsFetchingNextPage: () =>
        useReservationStore((state) => state.isFetchingNextPage),
    useSearchFilters: () => useReservationStore((state) => state.searchFilters),
    usePagination: () => useReservationStore((state) => state.pagination),
    useError: () => useReservationStore((state) => state.error),
    useCurrentFilter: () => useReservationStore((state) => state.currentFilter),
    useCanLoadMore: () =>
        useReservationStore(
            (state) => state.hasNext && !state.isFetchingNextPage && !!state.nextCursor
        ),
};
