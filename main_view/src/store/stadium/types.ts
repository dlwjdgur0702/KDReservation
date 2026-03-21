// src/store/stadium/types.ts

import type { Team } from "../team/types";

export interface Stadium {
    id: number;
    name: string;
    address: string;
    totalSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface StadiumTeam {
    id: number;
    team: Team;
    stadium: Stadium;
    isHome: boolean;
    priority: number;
}

export interface StadiumState {
    stadiums: Stadium[];
    loading: boolean;
    error: string | null;
}
