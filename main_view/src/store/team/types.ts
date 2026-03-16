// src/store/team/types.ts

import type { StadiumTeam } from "../stadium/types";

export interface TeamWithStadiums {
    id: number;
    name: string;
    description?: string;
    foundationDate: string;
    stadiumTeams: StadiumTeam[];
}

export interface Team {
    id: number;
    name: string;
    description?: string;
    foundationDate: string;
}

export interface TeamState {
    teams: Team[];
    teamsWithStadiums: TeamWithStadiums[];
    loading: boolean;
    error: string | null;
}
