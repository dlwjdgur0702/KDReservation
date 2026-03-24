// src/store/team/types.ts

import type { StadiumTeam } from "../stadium/types";
import type { Image } from "../image/types";

export interface Team {
    id: number;
    name: string;
    description?: string;
    foundationDate: string;
    stadiumTeams?: StadiumTeam[];
    logo?: Image;
}

export interface TeamState {
    teams: Team[];
    loading: boolean;
    error: string | null;
}

export interface TeamRequest {
    name: string;
    foundationDate: string;
}