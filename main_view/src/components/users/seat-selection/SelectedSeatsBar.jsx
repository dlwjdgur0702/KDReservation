// src/components/users/seat-selection/SelectedSeatsBar.jsx

import { formatNumber } from '@/utils/dateUtil';
import { seatManagerSelectors, seatSectionSelectors } from '@/store';
import { useMemo } from 'react';

/**
 * 선택한 좌석 정보 바 컴포넌트
 *
 * - 선택한 좌석 목록 표시
 * - 총 가격 계산 및 표시
 * - 결제 버튼 (좌석 선택 시 활성화)
 */
const SelectedSeatsBar = ({onCompleted}) => {
  // Get raw rows data from store
  const rows = seatManagerSelectors.useNewRows();
  const section = seatSectionSelectors.useSection();

  // Memoize filtered selected seats to prevent infinite re-renders
  const selectedSeats = useMemo(() => {
    if (!rows) return [];
    return Object.values(rows).flat().filter((seat) => seat.status === 'selected');
  }, [rows]);

  // Calculate total price
  const totalPrice = useMemo(() => {
    if (!section) return 0;
    return section.price * selectedSeats.length;
  }, [section, selectedSeats.length]);

  const handlePaymentClick = () => {
    onCompleted?.();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* 선택한 좌석 목록 */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-bold text-stone-800">선택한 좌석</h3>
              <span className="bg-[#4a7c59] text-white text-xs px-2 py-0.5 rounded-full">
                {selectedSeats.length}석
              </span>
            </div>

            {selectedSeats.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex items-center gap-1 px-3 py-1.5 bg-stone-100 rounded-lg text-sm"
                  >
                    <span className="font-medium text-stone-700">
                      {seat.rowName}{seat.seatNumber}
                    </span>
                    <span className="text-stone-400">|</span>
                    <span className="text-stone-600">{seat.section.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-stone-400">좌석을 선택해주세요</p>
            )}
          </div>

          {/* 총 가격 및 결제 버튼 */}
          <div className="flex items-center gap-6 ml-6">
            <div className="text-right">
              <p className="text-xs text-stone-500 mb-1">총 금액</p>
              <p className="text-2xl font-bold text-[#4a7c59]">
                ₩{formatNumber(totalPrice)}
              </p>
            </div>

            <button
              onClick={handlePaymentClick}
              disabled={selectedSeats.length === 0}
              className={`
                px-8 py-3 rounded-xl font-bold text-base transition-all duration-200
                ${
                  selectedSeats.length !== 0
                    ? 'bg-[#4a7c59] text-white hover:bg-[#3a6346] active:scale-105'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }
              `}
            >
              결제하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelectedSeatsBar;
