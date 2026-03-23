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
/**
 * @param page: 1부터 시작, 백엔드에서 인덱스로 변환.
*/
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
