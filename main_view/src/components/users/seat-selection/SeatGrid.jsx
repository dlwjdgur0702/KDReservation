// src/components/users/seat-selection/SeatGrid.jsx

import { useMemo } from 'react';
import { seatSelectionSelectors, seatSelectionUtils } from '@/store';
import SeatCard from './SeatCard';

// interface SeatGridProps {
//   onSeatToggle: (seat: import('@/store/seatSelection/types').Seat) => void;
// }

/**
 * 좌석 그리드 컴포넌트
 *
 * rowY, colX 기반 그리드 레이아웃
 * - 통로(aisle), 기둥(pillar), 출입구(entrance) 포함
 * - 상태별 색상 표시
 */
const SeatGrid = ({ onSeatToggle }) => {
  const { seats, lockedSeats, selectedSeats } = seatSelectionSelectors.useSeatsData();
  const loading = seatSelectionSelectors.useSeatsLoading();

  // 좌석 상태 계산 (memoized)
  const seatsWithStatus = useMemo(() => {
    return seats.map((seat) => ({
      ...seat,
      status: seatSelectionUtils.getSeatStatus(seat, lockedSeats, selectedSeats),
    }));
  }, [seats, lockedSeats, selectedSeats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#4a7c59] border-t-transparent rounded-full animate-spin" />
        <p className="ml-3 text-stone-500">좌석을 불러오는 중...</p>
      </div>
    );
  }

  // 그리드 레이아웃 계산
  const { gridRows, maxCols } = useMemo(() => {
    if (seatsWithStatus.length === 0) {
      return { gridRows: [], maxCols: 0 };
    }

    // rowY 기준 정렬 후 colX 기준 정렬
    const sortedSeats = [...seatsWithStatus].sort((a, b) => {
      if (a.rowY !== b.rowY) return a.rowY - b.rowY;
      return a.colX - b.colX;
    });

    // 고유한 rowY 값 추출
    const uniqueRows = [...new Set(sortedSeats.map((s) => s.rowY))].sort((a, b) => a - b);

    // 최대 colX 값
    const maxColX = Math.max(...sortedSeats.map((s) => s.colX));

    // row별 좌석 그룹화
    const gridRows = uniqueRows.map((rowY) => {
      const rowSeats = sortedSeats.filter((s) => s.rowY === rowY);
      return { rowY, seats: rowSeats };
    });

    return { gridRows, maxCols: maxColX };
  }, [seatsWithStatus]);

  if (seatsWithStatus.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-stone-500">좌석 정보가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="flex flex-col items-center gap-1">
        {/* 행 이름 표시 헤더 */}
        <div className="flex items-center gap-1 mb-2">
          <div className="w-8" /> {/* Spacer */}
          {Array.from({ length: maxCols }, (_, i) => (
            <div key={i} className="w-8 text-center text-xs text-stone-400">
              {i + 1}
            </div>
          ))}
        </div>

        {/* 좌석 그리드 */}
        {gridRows.map(({ rowY, seats }) => (
          <div key={rowY} className="flex items-center gap-1">
            {/* 행 이름 */}
            <div className="w-8 text-center text-sm font-medium text-stone-600">
              {seats[0]?.rowName}
            </div>

            {/* 좌석들 */}
            {Array.from({ length: maxCols }, (_, i) => {
              const seat = seats.find((s) => s.colX === i + 1);
              if (!seat) {
                return <div key={i} className="w-8 h-8" />;
              }
              return (
                <SeatCard
                  key={seat.id}
                  seat={seat}
                  onClick={() => onSeatToggle(seat)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* 범례 */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-stone-200">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-stone-200 rounded" />
          <span className="text-sm text-stone-600">선택 가능</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-emerald-500 rounded" />
          <span className="text-sm text-stone-600">선택한 좌석</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-red-200 rounded" />
          <span className="text-sm text-stone-600">이미 선택됨</span>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
