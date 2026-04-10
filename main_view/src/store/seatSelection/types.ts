// src/store/seatSelection/types.ts

// 기존 타입 재사용

/**
 * 좌석 선택 상태 관리를 위한 타입 정의
 */


// WebSocket 메시지 (백엔드 ScheduleSeatMessage 기준)
export interface ScheduleSeatMessage {
  scheduleId: number;
  sectionId: number;
  seatId: number;
  userId: number;
}

// 좌석 상태


// 상태 포함 좌석


// 좌석 선택 Store 상태
export interface SeatSelectionState {
  // UI State
  viewState: 'initial' | 'split';

}

// 좌석 선택 Store 액션
export interface SeatSelectionActions {
  // UI State
  setViewState: (state: 'initial' | 'split') => void;

  // Loading & Error

  // Reset
  reset: () => void;
}
