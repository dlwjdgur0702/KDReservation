
import { useSeatManagerStore } from ".";

export const useSeatManagerSelectors = {
    useLoading: () => useSeatManagerStore((state) => state.loading),
    useError: () => useSeatManagerStore((state) => state.error),
    useRows: () => useSeatManagerStore((state) => state.rows),
    useAdminMode: () => useSeatManagerStore((state) => state.adminMode),
    useSelectedSeat: () => useSeatManagerStore((state) => state.selectedSeat),
    useReset: () => useSeatManagerStore((state) => state.reset),

    //// new Functions
    useNewRows: () => useSeatManagerStore((state) => state.newRows),
    useCurrentViewpoints: () => useSeatManagerStore((state) => state.currentViewpoints),
    useResetViewpoints: () => useSeatManagerStore((state) => state.resetViewpoints),

    useCurrentSeat: (seatId: number) => useSeatManagerStore((state) => {
        if (!state.newRows) return null;
        if (typeof seatId !== 'number') return null;
        if (isNaN(seatId)) return null;

        const rows = state.newRows
        const seat = Object.values(rows).flat().find((s) => s.id === seatId);
        return seat || null;
    }),
}