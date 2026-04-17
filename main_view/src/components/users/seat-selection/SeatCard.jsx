// src/components/users/seat-selection/SeatCard.jsx

import { memo } from 'react';

/**
 * 개별 좌석 카드 컴포넌트
 *
 * 상태별 색상:
 * - available: bg-stone-200 hover:bg-stone-300 (선택 가능)
 * - locked: bg-red-200 cursor-not-allowed (다른 사용자 락)
 * - reserved: bg-amber-200 cursor-not-allowed (예약 완료)
 * - selected: bg-emerald-500 (내 선택)
 */
const SeatCard = ({ seat, onClick }) => {
  const { status, rowName, seatNumber, seatType } = seat;

  // 통로, 기둥, 출입구는 클릭 불가
  const isNonSeat = seatType === 'aisle' || seatType === 'pillar' || seatType === 'entrance';

  // 상태별 스타일
  const getStatusStyles = () => {
    if (isNonSeat) {
      return 'bg-transparent cursor-default';
    }

    switch (status) {
      case 'selected':
        return 'bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer';
      case 'locked':
        return 'bg-red-200 text-red-800 cursor-not-allowed';
      case 'reserved':
        return 'bg-amber-200 text-amber-800 cursor-not-allowed';
      case 'available':
      default:
        return 'bg-stone-200 text-stone-700 hover:bg-stone-300 cursor-pointer';
    }
  };

  // 표시 텍스트
  const getDisplayText = () => {
    if (isNonSeat) {
      switch (seatType) {
        case 'aisle':
          return '';
        case 'pillar':
          return '⊞';
        case 'entrance':
          return '◇';
        default:
          return '';
      }
    }
    return `${rowName}${seatNumber}`;
  };

  const handleClick = () => {
    // locked와 reserved 모두 클릭 불가
    if (!isNonSeat && status !== 'locked' && status !== 'reserved') {
      onClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-8 h-8 rounded-md text-xs font-medium
        flex items-center justify-center
        transition-all duration-150
        select-none
        ${getStatusStyles()}
      `}
      disabled={status === 'locked' || status === 'reserved' || isNonSeat}
      title={`${rowName}${seatNumber} - ${status}`}
    >
      {getDisplayText()}
    </button>
  );
};

// 메모이제이션: 불필요한 리렌더링 방지
export default memo(SeatCard);
