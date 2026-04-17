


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

export interface HealthCheckState {
    health: HealthResponse | null;
    loading: boolean;
    error: string | null;
}

export interface HealthCheckStateWithActions extends HealthCheckState {
    setHealth: (health: HealthResponse) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const initialState: HealthCheckState = {
    health: null,
    loading: true,
    error: null,
};