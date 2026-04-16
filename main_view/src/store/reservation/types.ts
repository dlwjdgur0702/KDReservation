export interface Reservation {
    id: number;
    reservation_code: string;
    user_id: number;
    user_name: string;
    schedule_id: number;
    stadium_name: string;
    home_team_name: string;
    away_team_name: string;
    total_amount: number;
    status: string;
    createdAt: string;
    updatedAt: string;
    seats?: {
        id: number;
        rowName: string;
        seatNumber: number;
        section_name: string;
    }[];
}

export interface ReservationFilters {
    keyword?: string;
    status?: string;
    teamId?: string | number;
    startDate?: string;
    endDate?: string;
    page: number;
    size: number;
}

export interface Pagination {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    size: number;
}

export interface ReservationState {
    reservations: Reservation[];
    selectedReservation: Reservation | null;
    filters: ReservationFilters;
    pagination: Pagination;
    loading: boolean;
    error: string | null;

    setReservations: (reservations: Reservation[]) => void;
    setSelectedReservation: (reservation: Reservation | null) => void;
    setFilters: (filters: Partial<ReservationFilters>) => void;
    setPagination: (pagination: Pagination) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    resetFilters: () => void;
}
