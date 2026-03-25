// src/components/admins/stadium/SeatGrid.jsx
import React from 'react';
import { useSeatStore } from '../../../store/stadium/seatStore';
import { useSeatAdmin } from '../../../hooks/admin/useSeatAdmin'; // useSeatAdmin import

const SeatGrid = ({ id, onSeatClick }) => {
  const { rows, adminMode } = useSeatStore(); // saveLayout 제거 (useSeatAdmin에서 처리)
  const { handleSaveLayout } = useSeatAdmin(); // handleSaveLayout 가져오기
  const currentMax = Math.max(...Object.values(rows).map(seats => seats.length), 1);

  return (
    <div className="xl:col-span-9">
      <div className="bg-slate-800/40 backdrop-blur-md p-10 rounded-3xl border border-slate-700/50 shadow-2xl min-h-[600px] flex flex-col">
        <div className="mb-10 border-b border-slate-700/50 pb-6">
          <h3 className="text-xl font-bold text-white mb-2">
            {adminMode === 'layout' ? '좌석 배치 미리보기' : '시야 사진 설정 모드'}
          </h3>
          <p className="text-sm text-slate-400 font-medium italic">
            {adminMode === 'layout' ? '* 좌석을 클릭하여 활성화/비활성화 여부를 설정하세요.' : '* 활성화된 좌석(파란색)을 클릭하여 시야 사진을 등록하세요.'}
          </p>
        </div>

        <div className="flex-1 flex items-center justify-center overflow-auto py-4 custom-scrollbar">
          <div className="grid gap-4 p-4" style={{ gridTemplateColumns: `60px repeat(${currentMax}, 42px)`, width: 'max-content' }}>
            {Object.entries(rows).map(([rowName, seats]) => (
              <React.Fragment key={rowName}>
                <div className="flex items-center justify-center font-black text-[#82b44a] text-base bg-[#82b44a]/10 rounded-xl border border-[#82b44a]/20 h-10 shadow-sm">{rowName}</div>
                
                {seats.map((seat, i) => {
                  let seatClasses = "w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold border transition-all duration-300 relative ";
                  if (adminMode === 'layout') {
                    seatClasses += seat.active ? 'bg-[#82b44a] text-white border-[#82b44a]/50 shadow-[0_0_15px_rgba(130,180,74,0.3)] cursor-pointer hover:scale-110' : 'bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-pointer hover:opacity-80';
                  } else {
                    seatClasses += seat.active ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.4)] cursor-pointer hover:scale-110 z-10' : 'bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-not-allowed';
                  }
                  return (
                    <div key={i} onClick={() => onSeatClick(rowName, i)} className={seatClasses}>
                      {i + 1}
                      {adminMode === 'view' && seat.viewImage && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-white rounded-full flex items-center justify-center text-[10px] text-blue-600 shadow-lg animate-bounce z-20">📸</span>
                      )}
                    </div>
                  );
                })}
                {Array.from({ length: currentMax - seats.length }).map((_, i) => <div key={`empty-${i}`} className="w-10 h-10" />)}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="flex justify-end mt-8">
          <button onClick={() => handleSaveLayout(id)} className="group flex items-center gap-3 px-12 py-4 bg-[#82b44a] hover:bg-[#92c45a] text-white rounded-2xl font-black shadow-[0_10px_25px_rgba(130,180,74,0.4)] transition-all hover:-translate-y-1 active:scale-95">
            <span className="text-xl">💾</span>
            <span>설정 저장하기</span>
            <span className="group-hover:translate-x-1 transition-transform ml-2">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
