// src/store/seatSection/types.ts

export interface SeatSection {
    id: number;
    name: string;
    number?: number;        // 섹션 번호
    floor: string;
    priceMultiplier: number;
    price: number;
    status: string;
    color?: string;         // 섹션 색상
    availableSeats?: number;
    stadium?: {             // 구장 정보
        id: number;
        name: string;
    };
}

export interface SeatSectionState {
    sections: SeatSection[];
    loading: boolean;
    error: string | null;
}
