import { useSeatManagerStore } from ".";

export const useSeatManagerSelectors = {
    useLoading: () => useSeatManagerStore((state) => state.loading),
    useCurrentType: () => useSeatManagerStore((state) => state.currentType),
    useError: () => useSeatManagerStore((state) => state.error),
    useRows: () => useSeatManagerStore((state) => state.rows),
    useAdminMode: () => useSeatManagerStore((state) => state.adminMode),
    useSelectedSeat: () => useSeatManagerStore((state) => state.selectedSeat),
}