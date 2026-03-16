// src/store/stadium/types.ts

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
    stadium: Stadium;
    isHome: boolean;
    priority: number;
}

export interface StadiumState {
    stadiums: Stadium[];
    loading: boolean;
    error: string | null;
}
