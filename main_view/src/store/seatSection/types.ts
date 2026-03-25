// src/store/seatSection/types.ts

export interface SeatSection {
    id: number;
    name: string;
    floor: string;
    priceMultiplier: number;
    price: number;
    status: string;
    availableSeats?: number;
}

export interface SeatSectionState {
    sections: SeatSection[];
    loading: boolean;
    error: string | null;
}
