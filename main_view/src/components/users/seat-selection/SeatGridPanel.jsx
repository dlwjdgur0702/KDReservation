// src/components/users/seat-selection/SeatGridPanel.jsx

import { useEffect } from 'react';
import SeatGrid from '@/components/users/seat-selection/SeatGrid';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorState } from '@/components/common/ErrorState';
import { loginSelectors, scheduleSelectors, seatManagerActions, seatSectionSelectors, seatManagerSelectors } from '../../../store';

// interface SeatGridPanelProps {
//   onSeatToggle?: (seat: import('@/store/seatSelection/types').Seat) => void;
// }

/**
 * 좌석 그리드 패널 컴포넌트
 *
 * - 기존 SeatGrid 컴포넌트 재사용
 * - 선택된 섹션의 좌석 목록 표시
 * - 50% 화면 너비 차지 (우측)
 */
const SeatGridPanel = ({ onSeatToggle }) => {
  const schedule = scheduleSelectors.useCurrentSchedule()
  const selectedSection = seatSectionSelectors.useSection()
  const seatRows = seatManagerSelectors.useNewRows()
  const guideLength = seatManagerSelectors.useGuideMaxNumber()
  const user = loginSelectors.useUser()

  // Loading & Error
  const sectionLoading = seatSectionSelectors.useLoading()
  const sectionError = seatSectionSelectors.useError()
  const seatLoading = seatManagerSelectors.useLoading()
  const seatError = seatSectionSelectors.useError()
  
  const loading = sectionLoading || seatLoading
  const error = seatError || sectionError

  // 섹션 선택 시 좌석 목록 조회
  useEffect(() => {
    if (selectedSection && schedule.id && user) {
      seatManagerActions.getSeatsInGridWithLock(schedule.id, selectedSection.id, user.id);  
    }
  }, [selectedSection, schedule.id]);

  // 좌석 토글 핸들러
  const handleSeatToggle = (seat) => {
    onSeatToggle?.(seat);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-2xl shadow-lg">
        <LoadingSpinner message="좌석을 불러오는 중..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-2xl shadow-lg">
        <ErrorState
          error={error}
          onRetry={() => {
            if (selectedSection && schedule.id) {
              seatManagerActions.getSeatsInGridWithLock(schedule.id, selectedSection.id, user.id);  
            }
          }}
          retryText="다시 시도"
        />
      </div>
    );
  }

  if (!selectedSection) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-2xl shadow-lg">
        <div className="text-center">
          <svg
            className="w-16 h-16 mx-auto text-stone-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
            />
          </svg>
          <p className="text-stone-500">좌석을 선택할 섹션을 선택해주세요</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* 헤더 */}
      <div className="px-6 py-4 border-b border-stone-200">
        <h2 className="text-xl font-bold text-stone-800">좌석 선택</h2>
        <p className="text-sm text-stone-500 mt-1">
          좌석을 클릭하여 선택하거나 해제할 수 있습니다
        </p>
      </div>

      {/* 좌석 그리드 (기존 컴포넌트 재사용) */}
      <div className="flex-1 overflow-hidden">
        <SeatGrid seatRows={seatRows} guideLength={guideLength} onSeatToggle={handleSeatToggle} />
      </div>
    </div>
  );
};

export default SeatGridPanel;
