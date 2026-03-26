// src/store/seatSelection/types.ts

// 기존 타입 재사용
import type { SeatSection } from '@/store/seatSection/types';
import type { Schedule } from '@/store/schedule/types';

/**
 * 좌석 선택 상태 관리를 위한 타입 정의
 */

// 좌석 타입 (백엔드 SeatType enum 기준)
export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';

// 좌석 엔티티 (백엔드 Seat 기준)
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

// WebSocket 메시지 (백엔드 ScheduleSeatMessage 기준)
export interface ScheduleSeatMessage {
  scheduleId: number;
  sectionId: number;
  seatId: number;
  userId: number;
}

// 좌석 상태
export type SeatStatus = 'available' | 'locked' | 'selected';

// 상태 포함 좌석
export interface SeatWithStatus extends Seat {
  status: SeatStatus;
}

// 좌석 선택 Store 상태
export interface SeatSelectionState {
  // Schedule Info
  scheduleId: number | null;
  schedule: Schedule | null;

  // Section & Seat Data
  sections: SeatSection[];
  selectedSectionId: number | null;
  seats: Seat[];
  lockedSeats: Set<number>;  // locked seat IDs
  selectedSeats: Seat[];

  // UI State
  viewState: 'initial' | 'split';

  // Loading & Error
  loading: {
    sections: boolean;
    seats: boolean;
    lock: boolean;
  };
  error: {
    sections: string | null;
    seats: string | null;
    lock: string | null;
  };
}

// 좌석 선택 Store 액션
export interface SeatSelectionActions {
  // Schedule
  setScheduleId: (id: number) => void;
  setSchedule: (schedule: Schedule) => void;

  // Section
  setSections: (sections: SeatSection[]) => void;
  setSelectedSectionId: (id: number | null) => void;

  // Seat
  setSeats: (seats: Seat[]) => void;
  addSelectedSeat: (seat: Seat) => void;
  removeSelectedSeat: (seatId: number) => void;
  clearSelectedSeats: () => void;
  toggleSeat: (seat: Seat) => void;

  // Locked Seats (WebSocket)
  addLockedSeat: (seatId: number) => void;
  removeLockedSeat: (seatId: number) => void;
  setLockedSeats: (seatIds: number[]) => void;

  // UI State
  setViewState: (state: 'initial' | 'split') => void;

  // Loading & Error
  setLoading: (key: keyof SeatSelectionState['loading'], value: boolean) => void;
  setError: (key: keyof SeatSelectionState['error'], value: string | null) => void;

  // Reset
  reset: () => void;
}
