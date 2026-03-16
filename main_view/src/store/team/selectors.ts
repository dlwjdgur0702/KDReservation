// src/store/team/selectors.ts
import { useTeamStore } from "./index";

export const teamSelectors = {
    useTeams: () => useTeamStore((state) => state.teams),
    useTeamsWithStadiums: () =>
        useTeamStore((state) => state.teamsWithStadiums),
    useLoading: () => useTeamStore((state) => state.loading),
    useError: () => useTeamStore((state) => state.error),
    useTeamById: (id: number) =>
        useTeamStore((state) =>
            state.teamsWithStadiums.find((team) => team.id === Number(id)),
        ),
};
