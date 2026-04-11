import type { Stadium } from "./Stadium";
import type { Team } from "./Team";

export interface Schedule {
    id: number;
    title?: string;
    matchDate: string;
    match?: {
        id: number;
        title?: string;
        homeTeam: Team;
        awayTeam: Team;
        stadium: Stadium;
    };
    status: ScheduleStatus;
    homeTeamId?: number;
    awayTeamId?: number;
    stadiumId?: number;
    createdAt: string;
    updatedAt: string;
}

export type ScheduleStatus = 'cancel' | 'playBefore' | 'playing' | 'endPlaying'