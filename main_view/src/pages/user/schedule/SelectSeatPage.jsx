// src/pages/user/schedule/SelectSeatPage.jsx

import { useEffect, useCallback, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useSeatSelectionStore, useScheduleStore, useLoginStore, seatSelectionSelectors } from '@/store';
import { reservationApi } from '@/apis/reservation';
import { seatLockService } from '@/services/websocket/seatLockService';
import { getLockedSeats, unlockSeat, unlockSeatsBatch } from '@/apis/seat';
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
  const section = seatSectionSelectors.useSection()

  // Seat
  const { toggleSeat } = useSeatSelectionStore.getState();
  const reset = useSeatSelectionStore((state) => state.reset);
  const viewState = useSeatSelectionStore((state) => state.viewState)
  const setViewState = useSeatSelectionStore((state) => state.setViewState)

  const canCheckout = seatSelectionSelectors.useCanCheckout();

  // WebSocket 연결 상태
  const [wsConnected, setWsConnected] = useState(false);

  // 이미 설정한 schedule ID 추적 (무한 루프 방지)
  const lastScheduleIdRef = useRef(null);

  // 페이지 이탈 시 선택한 좌석 락 해제
  useEffect(() => {
    const handleBeforeUnload = async () => {
      const currentState = useSeatSelectionStore.getState();
      const selectedSeats = currentState.selectedSeats;

      if (selectedSeats.length > 0 && user?.id && scheduleId && section) {
        const locks = selectedSeats.map(seat => ({
          scheduleId: Number(scheduleId),
          sectionId: section.id,
          seatId: seat.id,
          userId: user.id
        }));

        try {
          // 동기식으로 처리하기 위해 sendBeacon 사용 가능
          // 하지만 DELETE 요청은 sendBeacon으로 처리 불가하므로 fetch with keepalive
          await unlockSeatsBatch(locks);
        } catch (error) {
          console.error('페이지 이탈 시 좌석 락 해제 실패:', error);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [scheduleId, section, user]);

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

      // WebSocket 연결 (더미 처리를 위해 주석 처리)
      // seatLockService.connect(id);
    }

    // WebSocket 연결 상태 리스너 등록 (더미 연결 상태 유지)
    setWsConnected(true);
    /*
    const unsubscribe = seatLockService.onConnectionStateChange((connected) => {
      setWsConnected(connected);
      if (!connected) {
        toast.warning('실시간 연결이 끊어졌습니다. 좌석 정보가 최신이 아닐 수 있습니다.');
      }
    });
    */

    // 컴포넌트 언마운트 시 정리
    return () => {
      console.log('[SelectSeatPage] Cleanup');
      // unsubscribe();
      // seatLockService.disconnect();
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
  const handleSectionSelect = useCallback(async (selectedSection) => {
    // 이전 섹션의 선택한 좌석 락 해제
    const currentState = useSeatSelectionStore.getState();
    const selectedSeats = currentState.selectedSeats;
    const previousSection = useSeatSectionStore.getState().section

    if (selectedSeats.length > 0 && user?.id && scheduleId && previousSection) {
      try {
        const locks = selectedSeats.map(seat => ({
          scheduleId: Number(scheduleId),
          sectionId: previousSection.id,
          seatId: seat.id,
          userId: user.id
        }));
        // await unlockSeatsBatch(locks); // 주석 처리
        // 선택한 좌석 초기화
        currentState.clearSelectedSeats();
      } catch (error) {
        console.error('이전 섹션 좌석 락 해제 실패:', error);
      }
    }

    seatSectionActions.fetchById(selectedSection.id);
    setViewState('split');
    // 해당 섹션에 대한 WebSocket 구독 (주석 처리)
    // seatLockService.subscribeSection(selectedSection.id);

    // 잠긴 좌석 정보 가져오기
    try {
      const { setLockedSeats } = useSeatSelectionStore.getState();
      /*
      const locks = await getLockedSeats({
        scheduleId: Number(scheduleId),
        sectionId: selectedSection.id
      });
      */
      const locks = []; // 더미 데이터
      console.log('잠긴 좌석 정보 (더미):', locks);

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
      const currentUserId = user?.id || 1; // 더미 유저 ID
      if (!scheduleId) {
        console.error('Schedule not found');
        return;
      }

      // 현재 선택 상태 확인
      const currentState = useSeatSelectionStore.getState();
      const isCurrentlySelected = currentState.selectedSeats.find((s) => s.id === seat.id);

      if (isCurrentlySelected) {
        // 선택 해제 - 락 해제 API 호출 (주석 처리)
        try {
          /*
          await unlockSeat({
            scheduleId: Number(scheduleId),
            sectionId: section.id,
            seatId: seat.id,
            userId: currentUserId
          });
          */
          toggleSeat(seat);
        } catch (error) {
          console.error('좌석 락 해제 실패:', error);
          toast.error('좌석 선택 해제에 실패했습니다. 다시 시도해주세요.');
        }
      } else {
        // 선택 (락 요청)
        if (!section) {
          console.error('섹션을 먼저 선택해주세요.');
          toast.error('섹션을 먼저 선택해주세요.');
          return;
        }
        try {
          // const result = await seatLockService.lockSeat(seat, Number(scheduleId), section.id, currentUserId);
          const result = { success: true }; // 시뮬레이션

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
  const handlePayment = async () => {
    if (canCheckout) {
      const selectedSeats = useSeatSelectionStore.getState().selectedSeats;
      console.log("[SelectSeatPage] Current User Store:", user); // 스토어 데이터 로그
      
      try {
        // 예약 생성 API 호출
        const reservation = await reservationApi.createReservation({
          scheduleId: Number(scheduleId),
          seatIds: selectedSeats.map(s => s.id),
          sectionId: section?.id,
          userId: user.id
        });

        console.log("[SelectSeatPage] Navigating with User:", user); // 이동 시 데이터 로그

        // 예약 정보를 가지고 PaymentPage로 이동
        navigate('/tickets/payment', {
          state: {
            selectedSeats,
            scheduleId,
            selectedSection: section,
            user, // 반드시 user 객체 전달
            reservation
          }
        });
      } catch (error) {
        console.error("예약 생성 실패:", error);
        const errorMessage = error.response?.data?.message;
        
        if (error.response?.status === 409) {
          toast.error('이미 선점되었거나 예매 완료된 좌석이 포함되어 있습니다. 다시 확인해주세요.');
        } else if (error.response?.status === 400 && errorMessage?.includes('limit')) {
          toast.error('1인당 최대 예매 가능 수량(4매)을 초과하였습니다.');
        } else {
          toast.error(errorMessage || "예약 생성에 실패했습니다. 좌석 상태를 다시 확인해주세요.");
        }
      }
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
      {/* WebSocket 연결 상태 인디케이터 */}
      <div className="fixed top-4 right-4 z-50">
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium shadow-lg ${wsConnected
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white animate-pulse'
            }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-white' : 'bg-white animate-ping'
              }`}
          />
          <span>{wsConnected ? '실시간 연결됨' : '연결 끊깂'}</span>
        </div>
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex gap-2 p-4">
        {viewState === 'initial' ? (
          // 초기 상태: 섹션 패널 2/3 너비, 가운데 정렬
          <div className="w-2/3 h-full mx-auto">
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
      {viewState === 'split' ? (<SelectedSeatsBar onPayment={handlePayment} />) : null}
    </div>
  );
};

export default SelectSeatPage;
