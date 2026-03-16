// src/store/schedule/types.ts

import type { Stadium } from "../stadium/types";
import type { Team } from "../team/types";

export interface Schedule {
    id: number;
    title: string;
    matchDate: string;
    homeTeam: Team;
    awayTeam: Team;
    stadium: Stadium;
    createdAt: string;
    updatedAt: string;
}

export interface ScheduleSearchParams {
    keyword?: string;
    title?: string;
    homeTeamId?: number;
    awayTeamId?: number;
    stadiumId?: number;
    createdAfter?: string;
    createdBefore?: string;
    sort?: string;
    isDesc?: boolean;
    page?: number;
    size?: number;
}

export interface ScheduleState {
    schedules: Schedule[];
    loading: boolean;
    error: string | null;
}
