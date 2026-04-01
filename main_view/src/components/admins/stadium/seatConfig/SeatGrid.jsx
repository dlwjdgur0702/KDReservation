import React, { useState } from 'react';
import { useSeatManagerSelectors, seatManagerActions, useSeatManagerStore } from '@/store';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../common/Modal';
import { CheckCircle2, ImageIcon, EyeOff } from 'lucide-react';

const SeatGrid = ({ id, onSeatClick }) => {
  const navigate = useNavigate();
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const rows = useSeatManagerSelectors.useRows();
  const adminMode = useSeatManagerSelectors.useAdminMode();
  const loading = useSeatManagerSelectors.useLoading();

  const currentType = useSeatManagerSelectors.useCurrentType();

  const isObstructedMode = useSeatManagerStore(state => state.isObstructedMode);
  const setObstructedMode = useSeatManagerStore(state => state.setObstructedMode);
  const toggleObstructedStatus = useSeatManagerStore(state => state.toggleObstructedStatus);

  // 데이터 로딩 중 처리
  if (!rows || Object.keys(rows).length === 0) {
    return (
      <div className="xl:col-span-9 flex items-center justify-center bg-slate-800/40 rounded-3xl min-h-[600px] border border-slate-700/50">
        <div className="text-white text-lg animate-pulse">좌석 데이터를 불러오는 중입니다...</div>
      </div>
    );
  }

  // 저장 로직
  const onSave = async () => {
    const isSuccess = await seatManagerActions.saveLayout(Number(id), rows);

    if (isSuccess) {
      setIsSuccessModalOpen(true);
    } else {
      console.error("저장 실패");
    }
  };

  // 모달 확인 버튼 클릭 시 실행
  const handleModalConfirm = async () => {
    setIsSuccessModalOpen(false);
    navigate(-1);
  };

  const ViewModePalette = () => (
    <div className="flex gap-2 mb-4 p-2 bg-slate-900/50 rounded-2xl border border-slate-700 w-fit">
      <button
        onClick={() => setObstructedMode(false)}
        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${!isObstructedMode ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-800'
          }`}
      >
        <ImageIcon size={16} /> 이미지 등록
      </button>
      <button
        onClick={() => setObstructedMode(true)}
        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${isObstructedMode ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-800'
          }`}
      >
        <EyeOff size={16} /> 시야 방해석 지정
      </button>
    </div>
  );

  const SeatTypePalette = () => {
    const currentType = useSeatManagerSelectors.useCurrentType();
    const setCurrentType = useSeatManagerStore(state => state.setCurrentType);

    const typeConfig = [
      { id: 'regular', label: '좌석', color: 'bg-[#82b44a]', icon: '💺' },
      { id: 'aisle', label: '통로', color: 'bg-slate-700', icon: '🧹' },
      { id: 'pillar', label: '기둥', color: 'bg-orange-600', icon: '🏗️' },
      { id: 'entrance', label: '출입구', color: 'bg-red-600', icon: '🚪' },
    ];

    return (
      <div className="flex gap-2 mb-4 p-3 bg-slate-800 rounded-2xl border border-slate-700">
        {typeConfig.map((t) => (
          <button
            key={t.id}
            onClick={() => setCurrentType(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${currentType === t.id
                ? `${t.color} text-white shadow-lg scale-105`
                : 'bg-slate-900 text-slate-500 hover:bg-slate-700'
              }`}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>
    );
  }

  const currentMax = Math.max(...Object.values(rows).map(seats => Array.isArray(seats) ? seats.length : 0), 1);

  return (
    <div className="xl:col-span-9">
      <div className="bg-slate-800/40 backdrop-blur-md p-10 rounded-3xl border border-slate-700/50 shadow-2xl min-h-[600px] flex flex-col">
        {adminMode === 'layout' ? <SeatTypePalette /> : <ViewModePalette />}

        {/* 헤더 섹션 */}
        <div className="mb-10 border-b border-slate-700/50 pb-6">
          <h3 className="text-xl font-bold text-white mb-2">
            {adminMode === 'layout' ? '좌석 배치 미리보기' : '시야 사진 설정 모드'}
          </h3>
          <p className="text-sm text-slate-400 font-medium italic">
            {adminMode === 'layout' ? '* 비활성화된 좌석도 클릭하여 다시 활성화할 수 있습니다.' : '* 활성화된 좌석을 클릭하여 시야 사진을 등록하세요.'}
          </p>
        </div>

        {/* 그리드 영역 */}
        <div className="flex-1 flex items-center justify-center overflow-auto py-4 custom-scrollbar">
          <div className="grid gap-4 p-4" style={{ gridTemplateColumns: `60px repeat(${currentMax}, 42px)`, width: 'max-content' }}>
            {Object.entries(rows).map(([rowName, seats]) => {
              let displayNum = 0;

              return (
                <React.Fragment key={rowName}>
                  <div className="flex items-center justify-center font-black text-[#82b44a] text-base bg-[#82b44a]/10 rounded-xl border border-[#82b44a]/20 h-10 shadow-sm">
                    {rowName}
                  </div>

                  {Array.isArray(seats) && seats.map((seat, i) => {
                    if (seat.seatType === 'regular') displayNum++;
                    const currentSeatNumber = seat.seatType === 'regular' ? displayNum : null;

                    const isObstructedSeat = seat.isObstructed === true || seat.obstructed === true;

                    const baseClasses = "w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold border transition-all duration-300 relative ";
                    let stateClasses = "";
                    if (adminMode === 'layout') {
                      switch (seat.seatType) {
                        case 'regular':
                          stateClasses = "bg-[#82b44a] text-white border-[#82b44a]/50 shadow-[0_0_15px_rgba(130,180,74,0.2)] cursor-pointer hover:scale-110";
                          break;
                        case 'pillar':
                          stateClasses = "bg-orange-600 text-white border-orange-400 cursor-pointer hover:scale-110";
                          break;
                        case 'entrance':
                          stateClasses = "bg-red-600 text-white border-red-400 cursor-pointer hover:scale-110";
                          break;
                        default: // aisle (통로)
                          stateClasses = "bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-pointer hover:bg-slate-800";
                      }
                    } else {
                      if (seat.seatType === 'regular') {
                        // 방해석일 경우 주황색, 아닐 경우 파란색
                        stateClasses = isObstructedSeat
                          ? "bg-orange-500 text-white border-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.4)] cursor-pointer hover:scale-110 z-10"
                          : "bg-blue-600 text-white border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.4)] cursor-pointer hover:scale-110 z-10";
                      } else {
                        stateClasses = "bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-not-allowed";
                      }
                    }

                    return (
                      <div
                        key={i}
                        onClick={() => {
                          // 1. 시야 모드이고 방해석 지정 모드가 켜져 있을 때
                          if (adminMode === 'view' && isObstructedMode) {
                            if (seat.seatType === 'regular') {
                              toggleObstructedStatus(rowName, i);
                            }
                          }
                          // 2. 이미지 등록 모드일 때 (기존 로직)
                          else {
                            onSeatClick(rowName, i);
                          }
                        }}
                        className={`${baseClasses} ${stateClasses}`}
                      >
                        {seat.seatType === 'regular' ? currentSeatNumber :
                          seat.seatType === 'pillar' ? 'P' :
                            seat.seatType === 'entrance' ? 'E' : ''}

                        {isObstructedSeat && adminMode === 'view' && (
                          <span className="absolute -top-1 -left-1 bg-white rounded-full p-0.5 text-orange-600 shadow-sm z-20">
                            <EyeOff size={10} strokeWidth={3} />
                          </span>
                        )}
                        {(seat.hasViewpoint || seat.viewImage) && adminMode === 'view' && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-white rounded-full flex items-center justify-center text-[10px] text-blue-600 shadow-lg animate-bounce z-20">📸</span>
                        )}
                      </div>
                    );
                  })}

                  {Array.from({ length: currentMax - (Array.isArray(seats) ? seats.length : 0) }).map((_, i) => (
                    <div key={`empty-${i}`} className="w-10 h-10" />
                  ))}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* 하단 버튼 섹션 */}
        <div className="flex justify-end mt-8">
          <button
            onClick={onSave}
            className="group flex items-center gap-3 px-12 py-4 bg-[#82b44a] hover:bg-[#92c45a] text-white rounded-2xl font-black shadow-[0_10px_25px_rgba(130,180,74,0.4)] transition-all hover:-translate-y-1 active:scale-95"
          >
            <span className="text-xl">💾</span>
            <span>설정 저장하기</span>
            <span className="group-hover:translate-x-1 transition-transform ml-2">→</span>
          </button>
        </div>
      </div>

      {/* ✅ 성공 알림 모달 */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={handleModalConfirm} // 배경 클릭 시에도 확인과 동일하게 처리
        title="설정 저장 완료"
        description="구장 좌석 배치 정보가 성공적으로 반영되었습니다."
        icon={CheckCircle2} // 성공 아이콘 연결
        size="sm"
        footer={
          <button
            onClick={handleModalConfirm}
            className="w-full sm:w-auto px-8 py-3 bg-[#82b44a] hover:bg-[#92c45a] text-white rounded-xl font-bold transition-all shadow-lg active:scale-95"
          >
            확인 및 목록으로 이동
          </button>
        }
      />
    </div>
  );
};

export default SeatGrid;