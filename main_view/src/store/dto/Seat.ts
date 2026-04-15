import type { Image } from "../image/types";
import type { SeatSection } from "./SeatSection";



export interface Seat {
  id: number;
  rowName: string;
  seatNumber: number;
  interruptedSight: boolean;
  colX: number;
  rowY: number;
  seatType: SeatType;
  section: SeatSection;
  status: SeatStatus;
  createdAt?: string;
  updatedAt?: string;
  viewpoints?: SeatViewpoint[];
}

export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';
export type SeatStatus = 'available' | 'locked' | 'selected' | 'reserved';

export interface SeatViewpoint {
    id: number;
    image: Image;
    createdAt: string;
    updatedAt: string;
}