import { useSeatManagerStore } from "."

export const seatManagerSelectors = {
    useLoading: () => useSeatManagerStore((state) => state.loading),
    useCurrentType: () => useSeatManagerStore((state) => state.currentType),
    useError: () => useSeatManagerStore((state) => state.error),
    useAdminMode: () => useSeatManagerStore((state) => state.adminMode),
    useReset: () => useSeatManagerStore((state) => state.reset),

    //// new Functions
    useNewRows: () => useSeatManagerStore((state) => state.newRows),
    useSplitView: () => useSeatManagerStore((state) => state.splitView),
    useCurrentViewpoints: () => useSeatManagerStore((state) => state.currentViewpoints),
    useResetViewpoints: () => useSeatManagerStore((state) => state.resetViewpoints),
    useGuideMaxNumber: () => useSeatManagerStore((state) => {
        const rows = state.newRows
        if (!rows) return 0;
        let max = 0
        Object.entries(rows).forEach((row) => {
            const count = row[1].length
            max = max > count ? max : count
        })
        return max
    }),
    useCurrentSeat: (seatId: number) => useSeatManagerStore((state) => {
        if (!state.newRows) return null;
        if (typeof seatId !== 'number') return null;
        if (isNaN(seatId)) return null;

        const rows = state.newRows
        const seat = Object.values(rows).flat().find((s) => s.id === seatId);
        return seat || null;
    }),
    useReservedSeats: () => useSeatManagerStore((state) => state.reservedSeats),
}