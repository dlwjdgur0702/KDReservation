import type { Stadium } from "./Stadium";


export interface SeatSection {
    id: number;
    name: string;
    properName: string;     // 고유 이름
    floor: string;
    priceMultiplier: number;
    price: number;
    capacity: number;
    status: string;
    color?: string;         // 섹션 색상
    stadium?: Stadium;
}

export type SeatSectionStatus = 'Available' | 'Construction';