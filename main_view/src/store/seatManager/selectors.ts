
import { useSeatManagerStore } from ".";

export const useSeatManagerSelectors = {
    useLoading: () => useSeatManagerStore((state) => state.loading),
    useError: () => useSeatManagerStore((state) => state.error),
    useRows: () => useSeatManagerStore((state) => state.rows),
    useAdminMode: () => useSeatManagerStore((state) => state.adminMode),
    useSelectedSeat: () => useSeatManagerStore((state) => state.selectedSeat),

    //// new Functions
    useNewRows: () => useSeatManagerStore((state) => state.newRows),
    useCurrentViewpoints: () => useSeatManagerStore((state) => state.currentViewpoints),

}