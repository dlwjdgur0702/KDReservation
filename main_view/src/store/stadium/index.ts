// src/store/stadium/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { StadiumState } from "./types";
import type { Stadium } from "../dto/Stadium";

interface StadiumStateWithActions extends StadiumState {
    setStadiums: (stadiums: Stadium[]) => void;
    setCurrentStadium: (stadium: Stadium | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: StadiumState = {
    stadiums: [],
    loading: true,
    error: null,
    currentStadium: null,
};

export const useStadiumStore = create<StadiumStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setStadiums: (stadiums) => set({ stadiums }),
            setCurrentStadium: (currentStadium) => set({ currentStadium }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "StadiumStore" },
    ),
);
