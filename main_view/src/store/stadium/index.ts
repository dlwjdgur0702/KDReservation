// src/store/stadium/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Stadium, StadiumState } from "./types";

interface StadiumStateWithActions extends StadiumState {
    setStadiums: (stadiums: Stadium[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: StadiumState = {
    stadiums: [],
    loading: true,
    error: null,
};

export const useStadiumStore = create<StadiumStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setStadiums: (stadiums) => set({ stadiums }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "StadiumStore" },
    ),
);
