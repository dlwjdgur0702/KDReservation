import type { Team } from "../dto/Team";


export interface TeamState {
    teams: Team[];
    loading: boolean;
    error: string | null;
}

export interface TeamRequest {
    name: string;
    foundationDate: string;
}