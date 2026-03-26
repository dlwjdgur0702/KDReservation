// src/store/calendar/types.ts
import type { Schedule } from "../schedule/types";

export interface CalendarSchedule {
    id: number;
    matchDate: string;        // ISO 8601 format
    title: string;
    match?: {
        id: number;
        title?: string;
        homeTeam: {
            id: number;
            name: string;
            logoUrl?: string;
        };
        awayTeam: {
            id: number;
            name: string;
            logoUrl?: string;
        };
        stadium?: {
            id: number;
            name: string;
        };
    };
}

export interface CalendarState {
    // 현재 보고 있는 달력 연/월
    currentYear: number;
    currentMonth: number;

    // 해당 달의 경기 일정
    schedules: CalendarSchedule[];

    // 날짜별 경기 매핑 ("YYYY-MM-DD" -> schedules[])
    schedulesByDate: Map<string, CalendarSchedule[]>;

    // 로딩/에러 상태
    loading: boolean;
    error: string | null;
}

export interface CalendarActions {
    // State setters
    setCurrentYear: (year: number) => void;
    setCurrentMonth: (month: number) => void;
    setSchedules: (schedules: CalendarSchedule[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;

    // Data fetching
    fetchByMonth: (year: number, month: number) => Promise<void>;
    fetchUpcomingDays: (days?: number) => Promise<void>;

    // Navigation
    previousMonth: () => void;
    nextMonth: () => void;
    goToToday: () => void;

    // Reset
    reset: () => void;
}

export type CalendarStore = CalendarState & CalendarActions;
