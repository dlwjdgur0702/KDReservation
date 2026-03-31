import type { SeatSection } from "./SeatSection";



export interface Seat {
  id: number;
  rowName: string;
  seatNumber: number;
  colX: number;
  rowY: number;
  hasViewpoint: boolean;
  seatType: SeatType;
  section: SeatSection;
  createdAt?: string;
  updatedAt?: string;
}

export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';