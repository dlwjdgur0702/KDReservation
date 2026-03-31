// src/components/users/seat-selection/SectionPanel.jsx

import { useEffect } from 'react';
import { useSeatSelectionStore } from '@/store';
import { seatSectionActions } from '@/store';
import SeatSectionList from '@/components/users/schedule/SeatSectionList';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorState } from '@/components/common/ErrorState';

// interface SectionPanelProps {
//   onSectionSelect?: (section: import('@/store/seatSection/types').SeatSection) => void;
// }

/**
 * 섹션 선택 패널 컴포넌트
 *
 * - 기존 SeatSectionList 컴포넌트 재사용
 * - 선택된 섹션 하이라이트
 * - 50% 화면 너비 차지 (좌측)
 */
const SectionPanel = ({ onSectionSelect }) => {
  const sections = useSeatSelectionStore((state) => state.sections);
  const selectedSectionId = useSeatSelectionStore((state) => state.selectedSectionId);
  const loading = useSeatSelectionStore((state) => state.loading.sections);
  const error = useSeatSelectionStore((state) => state.error.sections);
  const schedule = useSeatSelectionStore((state) => state.schedule);

  // 스케줄의 구장 ID로 섹션 목록 조회
  useEffect(() => {
    if (schedule?.match?.stadium?.id) {
      seatSectionActions.fetchByStadium(schedule.match.stadium.id);
    }
  }, [schedule?.match?.stadium?.id]);

  // 섹션 선택 핸들러
  const handleSectionSelect = (section) => {
    onSectionSelect?.(section);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-2xl shadow-lg">
        <LoadingSpinner message="섹션을 불러오는 중..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-2xl shadow-lg">
        <ErrorState
          error={error}
          onRetry={() => {
            if (schedule?.match?.stadium?.id) {
              seatSectionActions.fetchByStadium(schedule.match.stadium.id);
            }
          }}
          retryText="다시 시도"
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* 헤더 */}
      <div className="px-6 py-4 border-b border-stone-200">
        <h2 className="text-xl font-bold text-stone-800">섹션 선택</h2>
        {selectedSectionId && (
          <p className="text-sm text-stone-500 mt-1">
            다른 섹션을 선택하여 변경할 수 있습니다
          </p>
        )}
      </div>

      {/* 섹션 목록 (기존 컴포넌트 재사용) */}
      <div className="flex-1 overflow-y-auto">
        <SeatSectionList onSectionSelect={handleSectionSelect} />
      </div>
    </div>
  );
};

export default SectionPanel;
