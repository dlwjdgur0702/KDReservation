import { create } from "zustand";
import { initialState, type HealthCheckStateWithActions } from "./type";
import { devtools } from "zustand/middleware";


export const useHealthCheckStore = create<HealthCheckStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setHealth: (health) => set({ health }),
            setReservationCount: (reservationCount) => set({ reservationCount }),
            setReservationTotalRevenue: (reservationTotalRevenue) => set({ reservationTotalRevenue }),
            setUpcomingSchedules: (upcomingSchedules) => set({ upcomingSchedules }),
            setMyTeam: (myTeam) => set({ myTeam }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
        }),
        { name: "HealthCheckStore" }
    )
)