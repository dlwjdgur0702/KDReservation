// src/store/seatSelection/selectors.ts

import { useSeatSelectionStore } from './index';
import { useShallow } from 'zustand/shallow';
import type { SeatStatus } from './types';
import type { Seat } from '../dto/Seat';

/**
 * 좌석 선택 Store 선택자 (Selectors)
 */

// 좌석 상태 계산
function getSeatStatus(
  seat: Seat,
  lockedSeats: Set<number>,
  selectedSeats: Seat[]
): SeatStatus {
  // 먼저 선택된 좌석인지 확인
  if (selectedSeats.find((s) => s.id === seat.id)) {
    return 'selected';
  }
  // 락된 좌석인지 확인
  if (lockedSeats.has(seat.id)) {
    return 'locked';
  }
  return 'available';
}

// 선택자들
export const seatSelectionSelectors = {
  // ============================================
  // Computed Selectors
  // ============================================

  /** 선택한 좌석 목록 */
  useSelectedSeats: () =>
    useSeatSelectionStore((state) => state.selectedSeats),

  /** 총 가격 계산 */
  useTotalPrice: () =>
    useSeatSelectionStore((state) =>
      state.selectedSeats.reduce((sum, seat) => sum + seat.section.price, 0)
    ),

  /** 선택한 좌석 수 */
  useSelectedSeatCount: () =>
    useSeatSelectionStore((state) => state.selectedSeats.length),

  /** 좌석 상태 포함 목록 (raw state만 반환) */
  useSeatsData: () =>
    useSeatSelectionStore(
      useShallow((state) => ({
        seats: state.seats,
        lockedSeats: state.lockedSeats,
        selectedSeats: state.selectedSeats,
      }))
    ),

  /** 선택 가능한 좌석만 필터링 */
  useAvailableSeats: () =>
    useSeatSelectionStore((state) => {
      return state.seats.filter(
        (seat) =>
          !state.lockedSeats.has(seat.id) &&
          !state.selectedSeats.find((s) => s.id === seat.id)
      );
    }),

  /** 현재 섹션의 총 좌석 수 */
  useTotalSeatCount: () =>
    useSeatSelectionStore((state) => state.seats.length),

  /** 락된 좌석 수 */
  useLockedSeatCount: () =>
    useSeatSelectionStore((state) => state.lockedSeats.size),

  // ============================================
  // Loading Selectors
  // ============================================

  /** 섹션 로딩 중 */
  useSectionsLoading: () =>
    useSeatSelectionStore((state) => state.loading.sections),

  /** 좌석 로딩 중 */
  useSeatsLoading: () =>
    useSeatSelectionStore((state) => state.loading.seats),

  /** 락 요청 중 */
  useLockLoading: () =>
    useSeatSelectionStore((state) => state.loading.lock),

  /** 로딩 중 (어떤 것이든) */
  useIsLoading: () =>
    useSeatSelectionStore((state) =>
      Object.values(state.loading).some((v) => v)
    ),

  // ============================================
  // Error Selectors
  // ============================================

  /** 섹션 에러 */
  useSectionsError: () =>
    useSeatSelectionStore((state) => state.error.sections),

  /** 좌석 에러 */
  useSeatsError: () =>
    useSeatSelectionStore((state) => state.error.seats),

  /** 락 에러 */
  useLockError: () =>
    useSeatSelectionStore((state) => state.error.lock),

  /** 에러 있음 (어떤 것이든) */
  useHasError: () =>
    useSeatSelectionStore((state) =>
      Object.values(state.error).some((e) => e !== null)
    ),

  // ============================================
  // Convenience Selectors
  // ============================================

  /** 초기 상태인지 */
  useIsInitialState: () =>
    useSeatSelectionStore((state) => state.viewState === 'initial'),

  /** 분할 상태인지 */
  useIsSplitState: () =>
    useSeatSelectionStore((state) => state.viewState === 'split'),

  /** 선택한 섹션 */
  useSelectedSection: () =>
    useSeatSelectionStore((state) =>
      state.sections.find((s) => s.id === state.selectedSectionId) || null
    ),

  /** 결제 가능한지 (좌석 선택됨) */
  useCanCheckout: () =>
    useSeatSelectionStore((state) => state.selectedSeats.length > 0),
};

// Utility functions (not hooks)
export const seatSelectionUtils = {
  /** 좌석 상태 계산 (hook 외부에서 사용) */
  getSeatStatus,

  /** 총 가격 계산 (hook 외부에서 사용) */
  calculateTotalPrice: (seats: Seat[]) =>
    seats.reduce((sum, seat) => sum + seat.section.price, 0),
};
