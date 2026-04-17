import { useHealthCheckStore } from ".";


export const healthSelectors = {
    useHealth: () => useHealthCheckStore((state) => state.health),
    useReservationCount: () => useHealthCheckStore((state) => state.reservationCount),
    useReservationTotalRevenue: () => useHealthCheckStore((state) => state.reservationTotalRevenue),
    useUpcomingSchedules: () => useHealthCheckStore((state) => state.upcomingSchedules),
    useMyTeam: () => useHealthCheckStore((state) => state.myTeam),
    useLoading: () => useHealthCheckStore((state) => state.loading),
    useError: () => useHealthCheckStore((state) => state.error),
}