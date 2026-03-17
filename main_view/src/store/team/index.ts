// src/store/team/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Team, TeamState } from "./types";

interface TeamStateWithActions extends TeamState {
    setTeams: (teams: Team[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: TeamState = {
    teams: [],
    loading: true,
    error: null,
};

export const useTeamStore = create<TeamStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setTeams: (teams) => set({ teams }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "TeamStore" },
    ),
);
