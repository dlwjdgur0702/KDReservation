// src/pages/user/schedule/SelectSeatPage.jsx
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import SectionPanel from '@/components/users/seat-selection/SectionPanel';
import SeatGridPanel from '@/components/users/seat-selection/SeatGridPanel';
import SelectedSeatsBar from '@/components/users/seat-selection/SelectedSeatsBar';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorState } from '@/components/common/ErrorState';
import { useSeat } from '../../../hooks/seat-selection/useSeat';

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
  // const { setLockSeats, setSelectSeat, setAvailableSeat, reset } = useSeatManagerStore.getState()

  const {
    handleSeatToggle,
    handleSectionSelect,
    onClickCompletedSelection,
    loading,
    error,
    wsConnected,
    splitView,
    schedule,
  } = useSeat(scheduleId)

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);


  // 로딩 상태
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-stone-50">
        <LoadingSpinner message="경기 정보를 불러오는 중..." />
      </div>
    );
  }

  // 에러 상태
  if (error) {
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
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium shadow-lg ${
            wsConnected
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white animate-pulse'
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              wsConnected ? 'bg-white' : 'bg-white animate-ping'
            }`}
          />
          <span>{wsConnected ? '실시간 연결됨' : '연결이 끊겼습니다.'}</span>
        </div>
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex gap-2 p-4">
        {splitView === 'initial' ? (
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
              <SeatGridPanel schedule={schedule} onSeatToggle={handleSeatToggle} />
            </div>
          </>
        )}
      </div>

      {/* 하단: 선택한 좌석 바 */}
      {splitView === 'split' ? (<SelectedSeatsBar onPayment={onClickCompletedSelection} />) : null}
      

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
