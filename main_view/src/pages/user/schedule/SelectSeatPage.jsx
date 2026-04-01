// src/pages/user/schedule/SelectSeatPage.jsx

import { useEffect, useCallback, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useSeatSelectionStore, useScheduleStore, useLoginStore, seatSelectionSelectors } from '@/store';
import { seatLockService } from '@/services/websocket/seatLockService';
import { getLockedSeats } from '@/apis/seat';
import SectionPanel from '@/components/users/seat-selection/SectionPanel';
import SeatGridPanel from '@/components/users/seat-selection/SeatGridPanel';
import SelectedSeatsBar from '@/components/users/seat-selection/SelectedSeatsBar';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorState } from '@/components/common/ErrorState';
import { loginSelectors, scheduleActions, scheduleSelectors, seatManagerActions, seatSectionActions, seatSectionSelectors, seatSelectionActions, useSeatManagerStore, useSeatSectionStore } from '../../../store';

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

  // Schedule
  const schedule = scheduleSelectors.useCurrentSchedule()
  const scheduleLoading = scheduleSelectors.useLoading()
  const scheduleError = scheduleSelectors.useError()

  // User
  const user = loginSelectors.useUser()

  // Section - 훅으로 구독하여 상태 변경 시 재렌더링
  const section = useSeatSectionStore((state) => state.section)
  
  // Seat
  const { toggleSeat } = useSeatSelectionStore.getState();
  const reset = useSeatSelectionStore((state) => state.reset);
  const viewState = useSeatSelectionStore((state) => state.viewState)
  const setViewState = useSeatSelectionStore((state) => state.setViewState)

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
        scheduleActions.fetchSchedule(scheduleId);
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
  // useEffect(() => {
  //   if (scheduleId) {
  //     console.log('[SelectSeatPage] Setting scheduleId in seatSelection store:', Number(scheduleId));
  //     setScheduleId(Number(scheduleId));
  //   }
  // }, [scheduleId]);

  // 스케줄이 로드된 후 store 업데이트 (같은 ID면 다시 설정하지 않음)
  useEffect(() => {
    if (schedule && schedule.id === Number(scheduleId)) {
      // 같은 schedule ID면 다시 설정하지 않음 (무한 루프 방지)
      if (lastScheduleIdRef.current !== schedule.id) {
        scheduleActions.fetchSchedule(scheduleId).then(() => {
          lastScheduleIdRef.current = schedule.id;
        }) 
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule?.id, scheduleId]);

  // 섹션 선택 핸들러
  const handleSectionSelect = useCallback(async (section) => {
    seatSectionActions.fetchById(section.id);
    setViewState('split');
    // 해당 섹션에 대한 WebSocket 구독
    seatLockService.subscribeSection(section.id);

    // 잠긴 좌석 정보 가져오기
    try {
      const { setLockedSeats } = useSeatSelectionStore.getState();
      const locks = await getLockedSeats({
        scheduleId: Number(scheduleId),
        sectionId: section.id
      });

      // 다른 사용자가 잠근 좌석만 필터링
      const otherUserLockIds = locks
        .filter(lock => lock.userId !== user?.id)
        .map(lock => lock.seatId);

      setLockedSeats(otherUserLockIds);
    } catch (error) {
      console.error('Failed to fetch locked seats:', error);
      toast.error('잠긴 좌석 정보를 불러오지 못했습니다.');
    }
  }, [scheduleId, user]);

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
        if (!section) {
          console.error('섹션을 먼저 선택해주세요.');
          toast.error('섹션을 먼저 선택해주세요.');
          return;
        }
        try {
          const result = await seatLockService.lockSeat(seat, Number(scheduleId), section.id, currentUserId);
          if (result.success) {
            toggleSeat(seat);
          } else {
            console.error('좌석이 다른 사용자에 의해 잠겨 있습니다.');
            toast.error('이미 다른 사용자가 선택한 좌석입니다.');
          }
        } catch (error) {
          console.error('좌석 락 실패:', error);
          toast.error('좌석 선택에 실패했습니다. 다시 시도해주세요.');
        }
      }
    },
    [user, scheduleId, toggleSeat, section]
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
