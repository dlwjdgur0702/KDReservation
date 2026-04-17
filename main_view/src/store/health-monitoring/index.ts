import { create } from "zustand";
import { initialState, type HealthCheckStateWithActions } from "./type";
import { devtools } from "zustand/middleware";


export const useHealthCheckStore = create<HealthCheckStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setHealth: (health) => set({ health }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
        }),
        { name: "HealthCheckStore" }
    )
)