// src/store/seatSection/types.ts

import type { SeatSection } from "../dto/SeatSection";

export interface SeatSectionState {
    sections: SeatSection[];
    loading: boolean;
    error: string | null;
}
