import type { Schedule } from "../dto/Schedule";
import type { Team } from "../dto/Team";



export interface HealthResponse {
    status: string;
    timestamp: string;
    services: ServiceHealthStatus[];
}

export interface ServiceHealthStatus {
    name: string;
    status: string;
    latencyMs: number;
    error: string | null;
}

export interface ReservationCount {
    thisMonthCount: number;
    lastMonthCount: number;
    growthRate: number;
}

export interface ReservationTotalRevenue {
    thisMonthRevenue: number;
    lastMonthRevenue: number;
    growthRate: number;
}

export interface HealthCheckState {
    health: HealthResponse | null;
    reservationCount: ReservationCount | null;
    reservationTotalRevenue: ReservationTotalRevenue | null;
    upcomingSchedules: Schedule[] | null;
    myTeam: Team | null;
    loading: boolean;
    error: string | null;
}

export interface HealthCheckStateWithActions extends HealthCheckState {
    setHealth: (health: HealthResponse) => void;
    setReservationCount: (reservationCount: ReservationCount) => void;
    setReservationTotalRevenue: (reservationTotalRevenue: ReservationTotalRevenue) => void;
    setUpcomingSchedules: (upcomingSchedules: Schedule[]) => void;
    setMyTeam: (myTeam: Team) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const initialState: HealthCheckState = {
    health: null,
    reservationCount: null,
    reservationTotalRevenue: null,
    upcomingSchedules: null,
    myTeam: null,
    loading: true,
    error: null,
};