// src/store/team/selectors.ts
import { useTeamStore } from "./index";

export const teamSelectors = {
    useTeams: () => useTeamStore((state) => state.teams),
    useLoading: () => useTeamStore((state) => state.loading),
    useError: () => useTeamStore((state) => state.error),
    useTeamById: (id: string | number) =>
        useTeamStore((state) =>
            state.teams.find((team) => team.id === Number(id)),
        ),
};
