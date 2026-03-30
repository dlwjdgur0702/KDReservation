// src/store/stadium/types.ts

import type { Team } from "../team/types";

export interface Stadium {
    id: number;
    name: string;
    address: string;
    totalSeats: number;
    priority?: number;
    createdAt: string;
    updatedAt: string;
}

export interface StadiumTeam {
    id: number;
    team: Team;
    stadium: Stadium;
    priority: number;
}

export interface Seat {
    id: number;
    active: boolean;
    viewImage: string | null;
}

export type SeatRows = Record<string, Seat[]>;

export interface Section {
    id: number;
    name: string;
    floor: string;
    price: number;
    status: string;
    seats?: number;
}

export interface StadiumState {
    stadiums: Stadium[];
    loading: boolean;
    error: string | null;
    currentStadium: Stadium | null;
}

export interface SectionState {
    sections: Section[];
    currentSection: Section | null;
    loading: boolean;
    error: string | null;
}

export interface SeatState {
    rows: SeatRows;
    adminMode: 'layout' | 'view';
    selectedSeat: { rowName: string; index: number } | null;
    loading: boolean;
    error: string | null;
}
