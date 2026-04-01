import type { Team } from "./Team";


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
    priority: number;
}