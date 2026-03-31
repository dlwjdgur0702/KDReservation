// src/pages/user/schedule/SelectSeatPage.jsx

import { useEffect, useCallback, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSeatSelectionStore, useScheduleStore, useLoginStore, seatSelectionSelectors } from '@/store';
import { seatLockService } from '@/services/websocket/seatLockService';
import SectionPanel from '@/components/users/seat-selection/SectionPanel';
import SeatGridPanel from '@/components/users/seat-selection/SeatGridPanel';
import SelectedSeatsBar from '@/components/users/seat-selection/SelectedSeatsBar';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorState } from '@/components/common/ErrorState';

/**
 * 좌석 선택 페이지
 *
 * - 초기: 섹션 목록 전체 화면
 * - 섹션 선택: 50/50 분할 (섹션 | 좌석 그리드)
 * - WebSocket으로 실시간 좌석 락
 * - 하단: 선택한 좌석 바 + 결제 버튼
 */
const SelectSeatPage = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();

  // Store state - use shallow comparison for schedule store
  const schedule = useScheduleStore((state) => state.currentSchedule);
  const scheduleLoading = useScheduleStore((state) => state.detailLoading);
  const scheduleError = useScheduleStore((state) => state.detailError);
  const fetchSchedule = useScheduleStore((state) => state.fetchSchedule);

  const user = useLoginStore((state) => state.user);

  // Subscribe only to the specific state we need from seatSelection store
  const setScheduleId = useSeatSelectionStore((state) => state.setScheduleId);
  const setSchedule = useSeatSelectionStore((state) => state.setSchedule);
  const setSelectedSectionId = useSeatSelectionStore((state) => state.setSelectedSectionId);
  const toggleSeat = useSeatSelectionStore((state) => state.toggleSeat);
  const reset = useSeatSelectionStore((state) => state.reset);
  const selectedSectionId = useSeatSelectionStore((state) => state.selectedSectionId);
  const viewState = useSeatSelectionStore((state) => state.viewState);

  const canCheckout = seatSelectionSelectors.useCanCheckout();

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // 이미 설정한 schedule ID 추적 (무한 루프 방지)
  const lastScheduleIdRef = useRef(null);

  // 초기 데이터 로딩
  useEffect(() => {
    console.log('[SelectSeatPage] useEffect triggered', { scheduleId, schedule });
    if (scheduleId) {
      const id = Number(scheduleId);

      // 스케줄 데이터 로드
      if (!schedule || schedule.id !== id) {
        console.log('[SelectSeatPage] Fetching schedule:', scheduleId);
        fetchSchedule(scheduleId);
      }

      // WebSocket 연결
      seatLockService.connect(id);
    }

    // 컴포넌트 언마운트 시 정리
    return () => {
      console.log('[SelectSeatPage] Cleanup');
      seatLockService.disconnect();
      reset();
      lastScheduleIdRef.current = null;
    };
  }, [scheduleId]);

  // SeatSelection store 초기화 (scheduleId가 변경될 때만)
  useEffect(() => {
    if (scheduleId) {
      console.log('[SelectSeatPage] Setting scheduleId in seatSelection store:', Number(scheduleId));
      setScheduleId(Number(scheduleId));
    }
  }, [scheduleId]);

  // 스케줄이 로드된 후 store 업데이트 (같은 ID면 다시 설정하지 않음)
  useEffect(() => {
    if (schedule && schedule.id === Number(scheduleId)) {
      // 같은 schedule ID면 다시 설정하지 않음 (무한 루프 방지)
      if (lastScheduleIdRef.current !== schedule.id) {
        setSchedule(schedule);
        lastScheduleIdRef.current = schedule.id;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule?.id, scheduleId]);

  // 섹션 선택 핸들러
  const handleSectionSelect = useCallback((section) => {
    setSelectedSectionId(section.id);
    // 해당 섹션에 대한 WebSocket 구독
    seatLockService.subscribeSection(section.id);
  }, []);

  // 좌석 토글 핸들러
  const handleSeatToggle = useCallback(
    async (seat) => {
      const currentUserId = user?.id;
      if (!currentUserId || !scheduleId) {
        console.error('User or schedule not found');
        return;
      }

      // 현재 선택 상태 확인
      const currentState = useSeatSelectionStore.getState();
      const isCurrentlySelected = currentState.selectedSeats.find((s) => s.id === seat.id);

      if (isCurrentlySelected) {
        // 선택 해제 (락 해제는 서버에서 자동 처리)
        toggleSeat(seat);
      } else {
        // 선택 (락 요청)
        if (!selectedSectionId) {
          console.error('섹션을 먼저 선택해주세요.');
          return;
        }
        try {
          await seatLockService.lockSeat(Number(scheduleId), selectedSectionId, seat.id, currentUserId);
          toggleSeat(seat);
        } catch (error) {
          console.error('좌석 락 실패:', error);
        }
      }
    },
    [user, scheduleId, toggleSeat]
  );

  // 결제 핸들러
  const handlePayment = () => {
    if (canCheckout) {
      setShowPaymentModal(true);
    }
  };

  // 로딩 상태
  if (scheduleLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-stone-50">
        <LoadingSpinner message="경기 정보를 불러오는 중..." />
      </div>
    );
  }

  // 에러 상태
  if (scheduleError) {
    return (
      <div className="h-screen flex items-center justify-center bg-stone-50">
        <ErrorState
          error={scheduleError}
          onRetry={() => navigate('/')}
          retryText="홈으로 이동"
        />
      </div>
    );
  }

  // 데이터 없음
  if (!schedule) {
    return (
      <div className="h-screen flex items-center justify-center bg-stone-50">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <p className="text-stone-600">경기 정보를 찾을 수 없습니다.</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-[#4a7c59] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#3a6346] transition-colors"
          >
            홈으로 이동
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-stone-50 overflow-hidden">
      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex gap-4 p-4 pb-24">
        {viewState === 'initial' ? (
          // 초기 상태: 섹션 패널 전체 화면
          <div className="w-full h-full">
            <SectionPanel onSectionSelect={handleSectionSelect} />
          </div>
        ) : (
          // 분할 상태: 섹션 | 좌석 그리드
          <>
            <div className="w-1/2 h-full">
              <SectionPanel onSectionSelect={handleSectionSelect} />
            </div>
            <div className="w-1/2 h-full">
              <SeatGridPanel onSeatToggle={handleSeatToggle} />
            </div>
          </>
        )}
      </div>

      {/* 하단: 선택한 좌석 바 */}
      <SelectedSeatsBar onPayment={handlePayment} />

      {/* 결제 모달 (TODO: 추후 구현) */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">결제</h2>
            <p className="text-stone-600 mb-6">결제 기능은 준비 중입니다.</p>
            <button
              onClick={() => setShowPaymentModal(false)}
              className="w-full bg-[#4a7c59] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#3a6346] transition-colors"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectSeatPage;
