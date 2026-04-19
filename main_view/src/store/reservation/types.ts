import type { Seat } from "../dto/Seat";

// main_view/src/store/reservation/types.ts

export enum ReservationStatus {
    PENDING = "pending",
    PAID = "paid",
    CANCELLED = "cancelled",
    REFUNDED = "refunded",
    EXPIRED = "expired",
    FAILED = "failed"
}

export interface Reservation {
    id: number;
    totalAmount: number;
    status: ReservationStatus;
    reservationCode: string;
    userEmail: string;
    userName: string;
    userPhone: string;
    seatCount: number;
    createdAt: string;
    matchTime: string;
    matchTitle: string;
    stadium: string;
    paymentCode?: string;
    payMethod?: string;
    paidAt?: string;
    seats?: Seat[]
}

export interface MyReservationResponse {
    data: Reservation[];
    nextCursor: string | null;
    hasNext: boolean;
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
    // 데이터
    reservations: Reservation[];
    nextCursor: string | null;
    hasNext: boolean;

    // 로딩 상태
    loading: boolean;
    isFetchingNextPage: boolean;

    // 에러
    error: string | null;

    // 필터
    currentFilter: ReservationStatus[] | null;
    searchFilters: ReservationFilters | null;
    pagination: Pagination;
}
