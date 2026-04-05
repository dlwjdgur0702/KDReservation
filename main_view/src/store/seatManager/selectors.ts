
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
    useCurrentSeat: (seatId: number) => useSeatManagerStore((state) => {
        const rows = state.newRows
        const seat = Object.values(rows).flat().find((s) => s.id === seatId);
        return seat || null;
    }),
}