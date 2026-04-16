import { create } from "zustand";
import { initialState, type TicketStateWithActions } from "./type";
import { devtools } from "zustand/middleware";

export const useTicketStore = create<TicketStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setTickets: (tickets) => set({ tickets }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "TicketStore" },
    )
)