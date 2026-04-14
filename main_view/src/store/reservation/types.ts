// main_view/src/store/reservation/types.ts

export enum ReservationStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
    EXPIRED = "EXPIRED",
    FAILED = "FAILED"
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
}

export interface MyReservationResponse {
    data: Reservation[];
    nextCursor: string | null;
    hasNext: boolean;
}

export interface ReservationState {
    // 데이터
    reservations: Reservation[];
    nextCursor: string | null;
    hasNext: boolean;

    // 로딩 상태
    isLoading: boolean;
    isFetchingNextPage: boolean;

    // 에러
    error: string | null;

    // 현재 필터
    currentFilter: ReservationStatus[] | null;
}
